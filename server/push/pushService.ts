import webpush from "web-push";
import { getDb } from "../db";
import { pushSubscriptions } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

// Configure web-push with VAPID keys
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY || "";
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || "";

if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(
    "mailto:notificaciones@bottapropiedades.com",
    vapidPublicKey,
    vapidPrivateKey
  );
}

export interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: {
    url?: string;
    propertyId?: number;
    type?: string;
    [key: string]: any;
  };
}

/**
 * Save a push subscription for a user
 */
export async function savePushSubscription(
  userId: number,
  subscription: {
    endpoint: string;
    keys: {
      p256dh: string;
      auth: string;
    };
  },
  userAgent?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `push_${userId}_${Date.now()}`;

  // Check if this endpoint already exists for this user
  const existing = await db
    .select()
    .from(pushSubscriptions)
    .where(
      and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.endpoint, subscription.endpoint)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    // Update existing subscription
    await db
      .update(pushSubscriptions)
      .set({
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
        userAgent: userAgent || null,
        isActive: true,
      })
      .where(eq(pushSubscriptions.id, existing[0].id));
    return existing[0].id;
  }

  // Create new subscription
  await db.insert(pushSubscriptions).values({
    uniqueId,
    userId,
    endpoint: subscription.endpoint,
    p256dh: subscription.keys.p256dh,
    auth: subscription.keys.auth,
    userAgent: userAgent || null,
  });

  return uniqueId;
}

/**
 * Remove a push subscription
 */
export async function removePushSubscription(userId: number, endpoint: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(pushSubscriptions)
    .where(
      and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.endpoint, endpoint)
      )
    );
}

/**
 * Get all active subscriptions for a user
 */
export async function getUserSubscriptions(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(pushSubscriptions)
    .where(
      and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.isActive, true)
      )
    );
}

/**
 * Check if a user has any active push subscriptions
 */
export async function hasActivePushSubscription(userId: number) {
  const subscriptions = await getUserSubscriptions(userId);
  return subscriptions.length > 0;
}

/**
 * Send a push notification to a specific user
 */
export async function sendPushNotification(
  userId: number,
  payload: PushPayload
): Promise<{ success: number; failed: number }> {
  const subscriptions = await getUserSubscriptions(userId);
  
  if (subscriptions.length === 0) {
    return { success: 0, failed: 0 };
  }

  let success = 0;
  let failed = 0;

  for (const sub of subscriptions) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
        },
        JSON.stringify({
          title: payload.title,
          body: payload.body,
          icon: payload.icon || "/icon-192.png",
          badge: payload.badge || "/badge-72.png",
          tag: payload.tag || `notification-${Date.now()}`,
          data: payload.data || {},
        })
      );
      success++;
    } catch (error: any) {
      console.error(`[Push] Failed to send to subscription ${sub.id}:`, error.message);
      failed++;

      // If subscription is no longer valid, mark it as inactive
      if (error.statusCode === 404 || error.statusCode === 410) {
        const db = await getDb();
        if (db) {
          await db
            .update(pushSubscriptions)
            .set({ isActive: false })
            .where(eq(pushSubscriptions.id, sub.id));
        }
      }
    }
  }

  return { success, failed };
}

/**
 * Send push notifications to multiple users
 */
export async function sendPushNotificationToUsers(
  userIds: number[],
  payload: PushPayload
): Promise<{ totalSuccess: number; totalFailed: number }> {
  let totalSuccess = 0;
  let totalFailed = 0;

  for (const userId of userIds) {
    const result = await sendPushNotification(userId, payload);
    totalSuccess += result.success;
    totalFailed += result.failed;
  }

  return { totalSuccess, totalFailed };
}

/**
 * Send price change notification via push
 */
export async function sendPriceChangePushNotification(
  userId: number,
  propertyId: number,
  propertyTitle: string,
  oldPrice: number,
  newPrice: number,
  changePercentage: number
) {
  const isDecrease = changePercentage < 0;
  const direction = isDecrease ? "bajó" : "subió";
  const absChange = Math.abs(changePercentage).toFixed(1);

  const payload: PushPayload = {
    title: `💰 Cambio de precio`,
    body: `${propertyTitle} ${direction} ${absChange}%: $${oldPrice.toLocaleString()} → $${newPrice.toLocaleString()}`,
    tag: `price-change-${propertyId}`,
    data: {
      url: `/properties/${propertyId}`,
      propertyId,
      type: "price_change",
      oldPrice,
      newPrice,
      changePercentage,
    },
  };

  return await sendPushNotification(userId, payload);
}

/**
 * Send notification for new property matching saved search
 */
export async function sendNewPropertyPushNotification(
  userId: number,
  propertyId: number,
  propertyTitle: string,
  propertyCity: string,
  propertyPrice: number,
  searchName: string
) {
  const payload: PushPayload = {
    title: `🏠 Nueva propiedad`,
    body: `${propertyTitle} en ${propertyCity} - $${propertyPrice.toLocaleString()} (coincide con "${searchName}")`,
    tag: `new-property-${propertyId}`,
    data: {
      url: `/properties/${propertyId}`,
      propertyId,
      type: "new_property",
      searchName,
    },
  };

  return await sendPushNotification(userId, payload);
}

/**
 * Get VAPID public key for client subscription
 */
export function getVapidPublicKey() {
  return vapidPublicKey;
}
