import { getDb } from "../db";
import {
  priceAlertNotifications,
  priceHistory,
  favorites,
  properties,
  users,
  notificationPreferences,
  InsertPriceAlertNotification,
} from "../../drizzle/schema";
import { eq, and, desc, gte, sql, inArray } from "drizzle-orm";
import { randomUUID } from "crypto";
import {
  generatePriceChangeMessage,
  generateWhatsAppLink,
  formatPhoneForWhatsApp,
} from "../whatsapp/notificationService";
import { sendPushNotification, hasActivePushSubscription } from "../push/pushService";
import {
  sendEmail,
  generatePriceAlertEmailHtml,
  generatePriceAlertEmailText,
} from "../email/emailService";

/**
 * Price Alert Service
 * 
 * Detects price changes in properties and notifies users who have them as favorites.
 * Supports WhatsApp notifications via wa.me links.
 */

export interface PriceChangeInfo {
  propertyId: number;
  propertyTitle: string;
  propertyAddress: string;
  oldPrice: number;
  newPrice: number;
  changePercentage: number;
  priceHistoryId: number;
}

export interface UserToNotify {
  userId: number;
  userName: string | null;
  userEmail: string | null;
  whatsappPhone: string | null;
  whatsappEnabled: boolean;
  emailEnabled: boolean;
  minChangePercentage: number;
  priceChangeType: "decrease" | "increase" | "both";
}

/**
 * Get recent price decreases (within last 24 hours by default)
 */
export async function getRecentPriceDecreases(hoursAgo: number = 24): Promise<PriceChangeInfo[]> {
  const db = await getDb();
  if (!db) return [];

  const cutoffTime = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

  const results = await db
    .select({
      priceHistoryId: priceHistory.id,
      propertyId: priceHistory.propertyId,
      oldPrice: priceHistory.oldPrice,
      newPrice: priceHistory.newPrice,
      changePercentage: priceHistory.changePercentage,
      propertyTitle: properties.title,
      propertyCity: properties.city,
      propertyAddress: properties.address,
    })
    .from(priceHistory)
    .innerJoin(properties, eq(priceHistory.propertyId, properties.id))
    .where(
      and(
        gte(priceHistory.createdAt, cutoffTime),
        sql`${priceHistory.changePercentage} < 0` // Only decreases
      )
    )
    .orderBy(desc(priceHistory.createdAt));

  return results.map((r) => ({
    propertyId: r.propertyId,
    propertyTitle: r.propertyTitle,
    propertyAddress: `${r.propertyCity}${r.propertyAddress ? `, ${r.propertyAddress}` : ""}`,
    oldPrice: r.oldPrice || 0,
    newPrice: r.newPrice,
    changePercentage: Number(r.changePercentage) || 0,
    priceHistoryId: r.priceHistoryId,
  }));
}

/**
 * Get users who have a property as favorite and want notifications
 */
export async function getUsersToNotifyForProperty(propertyId: number): Promise<UserToNotify[]> {
  const db = await getDb();
  if (!db) return [];

  const results = await db
    .select({
      userId: users.id,
      userName: users.name,
      userEmail: users.email,
      whatsappPhone: users.whatsappPhone,
      whatsappEnabled: notificationPreferences.whatsappNotifications,
      emailEnabled: notificationPreferences.emailNotifications,
      minChangePercentage: notificationPreferences.minChangePercentage,
      priceChangeType: notificationPreferences.priceChangeType,
    })
    .from(favorites)
    .innerJoin(users, eq(favorites.userId, users.id))
    .leftJoin(notificationPreferences, eq(users.id, notificationPreferences.userId))
    .where(eq(favorites.propertyId, propertyId));

  return results.map((r) => ({
    userId: r.userId,
    userName: r.userName,
    userEmail: r.userEmail,
    whatsappPhone: r.whatsappPhone,
    whatsappEnabled: r.whatsappEnabled || false,
    emailEnabled: r.emailEnabled || false,
    minChangePercentage: Number(r.minChangePercentage) || 5,
    priceChangeType: r.priceChangeType || "both",
  }));
}

/**
 * Check if a notification was already sent for this user/property/price change
 */
export async function wasNotificationAlreadySent(
  userId: number,
  propertyId: number,
  priceHistoryId: number
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const existing = await db
    .select({ id: priceAlertNotifications.id })
    .from(priceAlertNotifications)
    .where(
      and(
        eq(priceAlertNotifications.userId, userId),
        eq(priceAlertNotifications.propertyId, propertyId),
        eq(priceAlertNotifications.priceHistoryId, priceHistoryId)
      )
    )
    .limit(1);

  return existing.length > 0;
}

/**
 * Create a price alert notification record
 */
export async function createPriceAlertNotification(
  data: Omit<InsertPriceAlertNotification, "uniqueId">
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(priceAlertNotifications).values({
    ...data,
    uniqueId: randomUUID(),
  });

  return result[0].insertId;
}

/**
 * Update notification status
 */
export async function updateNotificationStatus(
  notificationId: number,
  status: "pending" | "sent" | "failed" | "clicked",
  errorMessage?: string
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const updateData: any = { status };
  if (status === "sent") {
    updateData.sentAt = new Date();
  } else if (status === "clicked") {
    updateData.clickedAt = new Date();
  }
  if (errorMessage) {
    updateData.errorMessage = errorMessage;
  }

  await db
    .update(priceAlertNotifications)
    .set(updateData)
    .where(eq(priceAlertNotifications.id, notificationId));
}

/**
 * Generate WhatsApp notification for a price change
 */
export function generateWhatsAppNotification(
  user: UserToNotify,
  priceChange: PriceChangeInfo
): { whatsappLink: string; message: string } | null {
  if (!user.whatsappPhone || !user.whatsappEnabled) {
    return null;
  }

  const message = generatePriceChangeMessage({
    userId: user.userId,
    propertyId: priceChange.propertyId,
    propertyTitle: priceChange.propertyTitle,
    propertyAddress: priceChange.propertyAddress,
    oldPrice: priceChange.oldPrice,
    newPrice: priceChange.newPrice,
    changePercentage: priceChange.changePercentage,
  });

  const whatsappLink = generateWhatsAppLink(user.whatsappPhone, message);

  return { whatsappLink, message };
}

/**
 * Process price decreases and send notifications
 * Returns the number of notifications sent
 */
export async function processPriceDecreaseNotifications(): Promise<{
  processed: number;
  notificationsSent: number;
  errors: string[];
}> {
  const errors: string[] = [];
  let processed = 0;
  let notificationsSent = 0;

  try {
    // Get recent price decreases
    const priceDecreases = await getRecentPriceDecreases(24);
    console.log(`[PriceAlerts] Found ${priceDecreases.length} price decreases in last 24h`);

    for (const priceChange of priceDecreases) {
      processed++;

      // Get users who have this property as favorite
      const usersToNotify = await getUsersToNotifyForProperty(priceChange.propertyId);
      console.log(
        `[PriceAlerts] Property ${priceChange.propertyId}: ${usersToNotify.length} users to notify`
      );

      for (const user of usersToNotify) {
        try {
          // Check if user wants this type of notification
          const absChange = Math.abs(priceChange.changePercentage);
          if (absChange < user.minChangePercentage) {
            console.log(
              `[PriceAlerts] Skipping user ${user.userId}: change ${absChange}% < min ${user.minChangePercentage}%`
            );
            continue;
          }

          // Check if notification was already sent
          const alreadySent = await wasNotificationAlreadySent(
            user.userId,
            priceChange.propertyId,
            priceChange.priceHistoryId
          );
          if (alreadySent) {
            console.log(
              `[PriceAlerts] Skipping user ${user.userId}: notification already sent`
            );
            continue;
          }

          // Generate WhatsApp notification if enabled
          if (user.whatsappEnabled && user.whatsappPhone) {
            const notification = generateWhatsAppNotification(user, priceChange);
            if (notification) {
              // Create notification record
              const notificationId = await createPriceAlertNotification({
                userId: user.userId,
                propertyId: priceChange.propertyId,
                priceHistoryId: priceChange.priceHistoryId,
                notificationType: "whatsapp",
                oldPrice: priceChange.oldPrice,
                newPrice: priceChange.newPrice,
                changePercentage: String(priceChange.changePercentage),
                status: "sent",
              });

              // Mark as sent (in a real implementation, you would send via WhatsApp Business API)
              await updateNotificationStatus(notificationId, "sent");
              notificationsSent++;

              console.log(
                `[PriceAlerts] WhatsApp notification created for user ${user.userId}, property ${priceChange.propertyId}`
              );
            }
          }

          // Send push notification if user has active subscriptions
          const hasPush = await hasActivePushSubscription(user.userId);
          if (hasPush) {
            const changeDirection = priceChange.changePercentage < 0 ? "bajó" : "subió";
            const emoji = priceChange.changePercentage < 0 ? "📉" : "📈";
            const absChange = Math.abs(priceChange.changePercentage).toFixed(1);
            
            await sendPushNotification(user.userId, {
              title: `${emoji} ¡Cambio de precio!`,
              body: `${priceChange.propertyTitle} ${changeDirection} ${absChange}%`,
              icon: "/logo.png",
              tag: `price-alert-${priceChange.propertyId}`,
              data: {
                url: `/properties/${priceChange.propertyId}`,
                propertyId: priceChange.propertyId,
                type: "price_alert",
                oldPrice: priceChange.oldPrice,
                newPrice: priceChange.newPrice,
              },
            });

            // Create push notification record
            await createPriceAlertNotification({
              userId: user.userId,
              propertyId: priceChange.propertyId,
              priceHistoryId: priceChange.priceHistoryId,
              notificationType: "push",
              oldPrice: priceChange.oldPrice,
              newPrice: priceChange.newPrice,
              changePercentage: String(priceChange.changePercentage),
              status: "sent",
            });

            console.log(
              `[PriceAlerts] Push notification sent to user ${user.userId}, property ${priceChange.propertyId}`
            );
          }

          // Send email notification if user has email enabled
          if (user.emailEnabled && user.userEmail) {
            const propertyUrl = `https://bottapropiedades.com.uy/properties/${priceChange.propertyId}`;
            const emailHtml = generatePriceAlertEmailHtml(
              user.userName || "Usuario",
              priceChange.propertyTitle,
              priceChange.propertyAddress,
              priceChange.oldPrice,
              priceChange.newPrice,
              priceChange.changePercentage,
              "USD",
              propertyUrl
            );
            const emailText = generatePriceAlertEmailText(
              user.userName || "Usuario",
              priceChange.propertyTitle,
              priceChange.propertyAddress,
              priceChange.oldPrice,
              priceChange.newPrice,
              priceChange.changePercentage,
              "USD",
              propertyUrl
            );

            const changeDirection = priceChange.changePercentage < 0 ? "bajó" : "subió";
            const absChange = Math.abs(priceChange.changePercentage).toFixed(1);
            const emailSubject = `📉 ${priceChange.propertyTitle} ${changeDirection} ${absChange}%`;

            const emailResult = await sendEmail({
              to: user.userEmail,
              subject: emailSubject,
              html: emailHtml,
              text: emailText,
            });

            if (emailResult.success) {
              // Create email notification record
              await createPriceAlertNotification({
                userId: user.userId,
                propertyId: priceChange.propertyId,
                priceHistoryId: priceChange.priceHistoryId,
                notificationType: "email",
                oldPrice: priceChange.oldPrice,
                newPrice: priceChange.newPrice,
                changePercentage: String(priceChange.changePercentage),
                status: "sent",
              });
              notificationsSent++;

              console.log(
                `[PriceAlerts] Email notification sent to user ${user.userId} (${user.userEmail}), property ${priceChange.propertyId}`
              );
            } else {
              console.error(
                `[PriceAlerts] Failed to send email to user ${user.userId}: ${emailResult.error}`
              );
            }
          }
        } catch (userError: any) {
          errors.push(`User ${user.userId}: ${userError.message}`);
          console.error(`[PriceAlerts] Error notifying user ${user.userId}:`, userError);
        }
      }
    }
  } catch (error: any) {
    errors.push(`General error: ${error.message}`);
    console.error("[PriceAlerts] Error processing notifications:", error);
  }

  return { processed, notificationsSent, errors };
}

/**
 * Get pending notifications for a user (to show in UI)
 */
export async function getPendingNotificationsForUser(userId: number): Promise<
  Array<{
    id: number;
    propertyId: number;
    propertyTitle: string;
    oldPrice: number;
    newPrice: number;
    changePercentage: number;
    whatsappLink: string;
    createdAt: Date;
  }>
> {
  const db = await getDb();
  if (!db) return [];

  const results = await db
    .select({
      id: priceAlertNotifications.id,
      propertyId: priceAlertNotifications.propertyId,
      oldPrice: priceAlertNotifications.oldPrice,
      newPrice: priceAlertNotifications.newPrice,
      changePercentage: priceAlertNotifications.changePercentage,
      createdAt: priceAlertNotifications.createdAt,
      propertyTitle: properties.title,
      propertyCity: properties.city,
      propertyAddress: properties.address,
      whatsappPhone: users.whatsappPhone,
    })
    .from(priceAlertNotifications)
    .innerJoin(properties, eq(priceAlertNotifications.propertyId, properties.id))
    .innerJoin(users, eq(priceAlertNotifications.userId, users.id))
    .where(
      and(
        eq(priceAlertNotifications.userId, userId),
        eq(priceAlertNotifications.status, "sent"),
        eq(priceAlertNotifications.notificationType, "whatsapp")
      )
    )
    .orderBy(desc(priceAlertNotifications.createdAt))
    .limit(20);

  return results.map((r) => {
    const message = generatePriceChangeMessage({
      userId,
      propertyId: r.propertyId,
      propertyTitle: r.propertyTitle,
      propertyAddress: `${r.propertyCity}${r.propertyAddress ? `, ${r.propertyAddress}` : ""}`,
      oldPrice: r.oldPrice,
      newPrice: r.newPrice,
      changePercentage: Number(r.changePercentage),
    });

    return {
      id: r.id,
      propertyId: r.propertyId,
      propertyTitle: r.propertyTitle,
      oldPrice: r.oldPrice,
      newPrice: r.newPrice,
      changePercentage: Number(r.changePercentage),
      whatsappLink: r.whatsappPhone ? generateWhatsAppLink(r.whatsappPhone, message) : "",
      createdAt: r.createdAt,
    };
  });
}

/**
 * Mark notification as clicked (user opened WhatsApp link)
 */
export async function markNotificationAsClicked(notificationId: number): Promise<void> {
  await updateNotificationStatus(notificationId, "clicked");
}

/**
 * Get notification statistics for admin dashboard
 */
export async function getNotificationStats(): Promise<{
  total: number;
  sent: number;
  clicked: number;
  failed: number;
  pending: number;
}> {
  const db = await getDb();
  if (!db) return { total: 0, sent: 0, clicked: 0, failed: 0, pending: 0 };

  const results = await db
    .select({
      status: priceAlertNotifications.status,
      count: sql<number>`count(*)`,
    })
    .from(priceAlertNotifications)
    .groupBy(priceAlertNotifications.status);

  const stats = { total: 0, sent: 0, clicked: 0, failed: 0, pending: 0 };
  for (const r of results) {
    const count = Number(r.count);
    stats.total += count;
    if (r.status === "sent") stats.sent = count;
    else if (r.status === "clicked") stats.clicked = count;
    else if (r.status === "failed") stats.failed = count;
    else if (r.status === "pending") stats.pending = count;
  }

  return stats;
}
