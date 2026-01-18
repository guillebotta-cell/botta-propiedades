import { getDb } from "../db";
import { users, favorites, properties, notificationPreferences } from "../../drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";
import { notifyOwner } from "../_core/notification";

interface PriceChange {
  propertyId: number;
  oldPrice: number;
  newPrice: number;
  changePercentage: number;
  propertyTitle: string;
  propertyAddress: string;
}

interface UserToNotify {
  userId: number;
  email: string | null;
  name: string | null;
  priceChangeType: "decrease" | "increase" | "both";
  minChangePercentage: string;
  emailNotifications: boolean;
}

/**
 * Send email notifications to users about price changes in their favorite properties
 * This function is called after detecting price changes
 */
export async function sendPriceChangeEmails(priceChanges: PriceChange[]) {
  const db = await getDb();
  if (!db || priceChanges.length === 0) return { sent: 0, errors: 0 };

  const propertyIds = priceChanges.map((pc) => pc.propertyId);

  // Get all users who have these properties in their favorites
  const favoritesWithUsers = await db
    .select({
      userId: favorites.userId,
      propertyId: favorites.propertyId,
      email: users.email,
      name: users.name,
    })
    .from(favorites)
    .innerJoin(users, eq(favorites.userId, users.id))
    .where(inArray(favorites.propertyId, propertyIds));

  if (favoritesWithUsers.length === 0) return { sent: 0, errors: 0 };

  // Get notification preferences for these users
  const userIds = Array.from(new Set(favoritesWithUsers.map((f) => f.userId)));
  const preferences = await db
    .select()
    .from(notificationPreferences)
    .where(inArray(notificationPreferences.userId, userIds));

  const prefsMap = new Map(preferences.map((p) => [p.userId, p]));

  // Group price changes by user
  const userNotifications = new Map<
    number,
    { user: typeof favoritesWithUsers[0]; changes: PriceChange[] }
  >();

  for (const fav of favoritesWithUsers) {
    const priceChange = priceChanges.find((pc) => pc.propertyId === fav.propertyId);
    if (!priceChange) continue;

    const prefs = prefsMap.get(fav.userId);
    
    // Check if user wants email notifications
    if (!prefs?.emailNotifications) continue;
    if (!fav.email) continue;

    // Check if this type of change matches user preferences
    const changeType = priceChange.changePercentage < 0 ? "decrease" : "increase";
    if (prefs.priceChangeType !== "both" && prefs.priceChangeType !== changeType) {
      continue;
    }

    // Check minimum percentage threshold
    const minPercentage = parseFloat(prefs.minChangePercentage);
    if (Math.abs(priceChange.changePercentage) < minPercentage) {
      continue;
    }

    if (!userNotifications.has(fav.userId)) {
      userNotifications.set(fav.userId, { user: fav, changes: [] });
    }
    userNotifications.get(fav.userId)!.changes.push(priceChange);
  }

  let sent = 0;
  let errors = 0;

  // Send notifications for each user
  for (const [userId, { user, changes }] of Array.from(userNotifications.entries())) {
    try {
      // For now, we'll use the notifyOwner function to send notifications
      // In a production environment, you would integrate with an email service
      // like SendGrid, Mailgun, or AWS SES
      
      const emailContent = formatEmailContent(user.name || "Usuario", changes);
      
      // Log the email that would be sent
      console.log(`[Email] Would send to ${user.email}:`, emailContent);
      
      // Use the built-in notification system to notify the owner about email attempts
      // This serves as a placeholder until a proper email service is integrated
      await notifyOwner({
        title: `Notificación de cambio de precio para ${user.email}`,
        content: emailContent,
      });

      sent++;
    } catch (error) {
      console.error(`[Email] Failed to send to user ${userId}:`, error);
      errors++;
    }
  }

  return { sent, errors };
}

function formatEmailContent(userName: string, changes: PriceChange[]): string {
  const lines = [
    `Hola ${userName},`,
    "",
    "Te informamos que las siguientes propiedades de tu lista de favoritos han tenido cambios de precio:",
    "",
  ];

  for (const change of changes) {
    const direction = change.changePercentage < 0 ? "bajó" : "subió";
    const emoji = change.changePercentage < 0 ? "📉" : "📈";
    
    lines.push(
      `${emoji} ${change.propertyTitle}`,
      `   Ubicación: ${change.propertyAddress}`,
      `   Precio anterior: $${change.oldPrice.toLocaleString()}`,
      `   Precio nuevo: $${change.newPrice.toLocaleString()}`,
      `   El precio ${direction} un ${Math.abs(change.changePercentage).toFixed(1)}%`,
      ""
    );
  }

  lines.push(
    "Visita Botta Propiedades para ver más detalles.",
    "",
    "Saludos,",
    "El equipo de Botta Propiedades"
  );

  return lines.join("\n");
}

/**
 * Format price change data for email notifications
 */
export function preparePriceChangeData(
  propertyId: number,
  oldPrice: number,
  newPrice: number,
  propertyTitle: string,
  propertyAddress: string
): PriceChange {
  const changePercentage = ((newPrice - oldPrice) / oldPrice) * 100;
  
  return {
    propertyId,
    oldPrice,
    newPrice,
    changePercentage,
    propertyTitle,
    propertyAddress,
  };
}
