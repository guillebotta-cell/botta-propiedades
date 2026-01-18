import { getDb } from "../db";
import { users, notificationPreferences } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

/**
 * WhatsApp Notification Service
 * 
 * This service generates WhatsApp message links for price change notifications.
 * Since direct WhatsApp API requires business verification, we use the wa.me link
 * approach which opens WhatsApp with a pre-filled message.
 * 
 * For production with high volume, consider:
 * - WhatsApp Business API (requires Meta Business verification)
 * - Twilio WhatsApp API
 * - MessageBird WhatsApp API
 */

export interface WhatsAppNotificationPayload {
  userId: number;
  propertyId: number;
  propertyTitle: string;
  propertyAddress: string;
  oldPrice: number;
  newPrice: number;
  changePercentage: number;
}

/**
 * Format phone number for WhatsApp (remove spaces, dashes, and ensure country code)
 */
export function formatPhoneForWhatsApp(phone: string): string {
  // Remove all non-numeric characters except +
  let cleaned = phone.replace(/[^\d+]/g, "");
  
  // If starts with +, remove it for wa.me format
  if (cleaned.startsWith("+")) {
    cleaned = cleaned.substring(1);
  }
  
  // If starts with 0, assume it's a local number and needs country code
  // Default to Uruguay (+598) if no country code
  if (cleaned.startsWith("0")) {
    cleaned = "598" + cleaned.substring(1);
  }
  
  // If number is too short (less than 10 digits), assume Uruguay
  if (cleaned.length < 10) {
    cleaned = "598" + cleaned;
  }
  
  return cleaned;
}

/**
 * Generate WhatsApp message for price change notification
 */
export function generatePriceChangeMessage(payload: WhatsAppNotificationPayload): string {
  const isDecrease = payload.changePercentage < 0;
  const direction = isDecrease ? "bajó" : "subió";
  const emoji = isDecrease ? "📉" : "📈";
  const absChange = Math.abs(payload.changePercentage).toFixed(1);
  
  const message = `${emoji} *Alerta de Precio - Botta Propiedades*

La propiedad que guardaste en favoritos tuvo un cambio de precio:

🏠 *${payload.propertyTitle}*
📍 ${payload.propertyAddress}

💰 El precio ${direction} un ${absChange}%
   De: $${payload.oldPrice.toLocaleString()}
   A: $${payload.newPrice.toLocaleString()}

Ver propiedad: https://bottapropiedades.com.uy/properties/${payload.propertyId}`;

  return message;
}

/**
 * Generate WhatsApp link for sending notification
 */
export function generateWhatsAppLink(phone: string, message: string): string {
  const formattedPhone = formatPhoneForWhatsApp(phone);
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
}

/**
 * Get user's WhatsApp phone number
 */
export async function getUserWhatsAppPhone(userId: number): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select({ whatsappPhone: users.whatsappPhone })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return result[0]?.whatsappPhone || null;
}

/**
 * Check if user has WhatsApp notifications enabled
 */
export async function hasWhatsAppNotificationsEnabled(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select({ whatsappNotifications: notificationPreferences.whatsappNotifications })
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId))
    .limit(1);

  return result[0]?.whatsappNotifications || false;
}

/**
 * Update user's WhatsApp phone number
 */
export async function updateUserWhatsAppPhone(userId: number, phone: string | null): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({ whatsappPhone: phone })
    .where(eq(users.id, userId));
}

/**
 * Store pending WhatsApp notification for later delivery
 * Since we can't send WhatsApp messages directly without business API,
 * we store them and show them to the user in the UI
 */
export interface PendingWhatsAppNotification {
  userId: number;
  phone: string;
  message: string;
  whatsappLink: string;
  propertyId: number;
  createdAt: Date;
}

// In-memory store for pending notifications (in production, use Redis or database)
const pendingNotifications: Map<number, PendingWhatsAppNotification[]> = new Map();

/**
 * Queue a WhatsApp notification for a user
 */
export async function queueWhatsAppNotification(
  payload: WhatsAppNotificationPayload
): Promise<{ success: boolean; whatsappLink?: string; error?: string }> {
  try {
    // Check if user has WhatsApp notifications enabled
    const enabled = await hasWhatsAppNotificationsEnabled(payload.userId);
    if (!enabled) {
      return { success: false, error: "WhatsApp notifications not enabled" };
    }

    // Get user's WhatsApp phone
    const phone = await getUserWhatsAppPhone(payload.userId);
    if (!phone) {
      return { success: false, error: "No WhatsApp phone number configured" };
    }

    // Generate message and link
    const message = generatePriceChangeMessage(payload);
    const whatsappLink = generateWhatsAppLink(phone, message);

    // Store pending notification
    const notification: PendingWhatsAppNotification = {
      userId: payload.userId,
      phone,
      message,
      whatsappLink,
      propertyId: payload.propertyId,
      createdAt: new Date(),
    };

    const userNotifications = pendingNotifications.get(payload.userId) || [];
    userNotifications.push(notification);
    pendingNotifications.set(payload.userId, userNotifications);

    console.log(`[WhatsApp] Queued notification for user ${payload.userId}`);

    return { success: true, whatsappLink };
  } catch (error: any) {
    console.error("[WhatsApp] Error queueing notification:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Get pending WhatsApp notifications for a user
 */
export function getPendingWhatsAppNotifications(userId: number): PendingWhatsAppNotification[] {
  return pendingNotifications.get(userId) || [];
}

/**
 * Clear pending WhatsApp notifications for a user
 */
export function clearPendingWhatsAppNotifications(userId: number): void {
  pendingNotifications.delete(userId);
}

/**
 * Send price change notification via WhatsApp
 * Returns the WhatsApp link that can be used to send the message
 */
export async function sendPriceChangeWhatsAppNotification(
  userId: number,
  propertyId: number,
  propertyTitle: string,
  propertyAddress: string,
  oldPrice: number,
  newPrice: number,
  changePercentage: number
): Promise<{ success: boolean; whatsappLink?: string; error?: string }> {
  return await queueWhatsAppNotification({
    userId,
    propertyId,
    propertyTitle,
    propertyAddress,
    oldPrice,
    newPrice,
    changePercentage,
  });
}
