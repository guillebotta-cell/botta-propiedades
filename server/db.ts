import { eq, and, gte, lte, like, or, desc, sql, asc, inArray, isNull, isNotNull, ne, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  users,
  properties,
  favorites,
  notifications,
  notificationPreferences,
  priceHistory,
  whatsappClicks,
  searchHistory,
  propertyViews,
  contactMessages,
  payments,
  favoriteFolders,
  favoriteFolderItems,
  pushSubscriptions,
  cities,
  neighborhoods,
  InsertUser,
  InsertProperty,
  InsertFavorite,
  InsertNotification,
  InsertNotificationPreference,
  InsertPriceHistory,
  InsertWhatsappClick,
  InsertSearchHistory,
  InsertPropertyView,
  InsertContactMessage,
  InsertPayment,
  InsertFavoriteFolder,
  InsertFavoriteFolderItem,
  InsertPushSubscription,
  InsertCity,
  InsertNeighborhood,
  savedSearches,
  InsertSavedSearch,
  teamGoals,
  InsertTeamGoal,
  teamMessages,
  InsertTeamMessage,
  invitations,
  InsertInvitation,
  leads,
  InsertLead,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================
// USER HELPERS
// ============================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============================================
// PROPERTY HELPERS
// ============================================

export async function getAllProperties(includeDeleted = false) {
  const db = await getDb();
  if (!db) return [];

  if (includeDeleted) {
    return await db.select().from(properties).orderBy(desc(properties.createdAt));
  }
  return await db.select().from(properties).where(isNull(properties.deletedAt)).orderBy(desc(properties.createdAt));
}

export async function getFeaturedProperties(limit = 6) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(properties)
    .where(and(eq(properties.featured, true), isNull(properties.deletedAt)))
    .orderBy(desc(properties.createdAt))
    .limit(limit);
}

export async function getPropertyCountByType(): Promise<Record<string, number>> {
  const db = await getDb();
  if (!db) return {};

  const result = await db
    .select({
      propertyType: properties.propertyType,
      count: count(),
    })
    .from(properties)
    .where(isNull(properties.deletedAt))
    .groupBy(properties.propertyType);

  // Convert to object with type as key and count as value
  const counts: Record<string, number> = {};
  let total = 0;
  for (const row of result) {
    if (row.propertyType) {
      counts[row.propertyType] = row.count;
      total += row.count;
    }
  }
  // Add total count
  counts[''] = total;
  return counts;
}

export async function getPropertyById(id: number, includeDeleted = false) {
  const db = await getDb();
  if (!db) return null;

  const conditions = includeDeleted 
    ? eq(properties.id, id)
    : and(eq(properties.id, id), isNull(properties.deletedAt));

  const result = await db
    .select()
    .from(properties)
    .where(conditions)
    .limit(1);
  return result[0] || null;
}

export async function getPropertiesByIds(ids: number[]) {
  const db = await getDb();
  if (!db) return [];
  if (ids.length === 0) return [];

  const result = await db
    .select()
    .from(properties)
    .where(inArray(properties.id, ids));
  
  // Maintain the order of IDs as requested
  return ids.map(id => result.find(p => p.id === id)).filter(Boolean);
}

export async function searchProperties(query: string) {
  const db = await getDb();
  if (!db) return [];

  const searchPattern = `%${query}%`;
  return await db
    .select()
    .from(properties)
    .where(
      or(
        like(properties.title, searchPattern),
        like(properties.description, searchPattern),
        like(properties.address, searchPattern),
        like(properties.city, searchPattern)
      )
    )
    .orderBy(desc(properties.createdAt));
}

export interface PropertyFilters {
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  bedrooms?: number;
  bathrooms?: number;
  city?: string;
  neighborhood?: string;
  propertyType?: string;
  status?: string;
  query?: string;
  // Floor filter for apartments
  floor?: number;
  // Feature filters
  hasPiscina?: boolean;
  hasJardin?: boolean;
  hasParrillero?: boolean;
  hasGarage?: boolean;
  // Rural filters
  soilType?: string;
  minHectares?: number;
  maxHectares?: number;
  hasWater?: boolean;
  hasElectricity?: boolean;
  hasGas?: boolean;
  hasInternet?: boolean;
  hasSewer?: boolean;
  // GPS location filter
  latitude?: number;
  longitude?: number;
  radius?: number; // in km
  // Sorting options
  sortBy?: "price" | "date" | "area" | "distance";
  sortOrder?: "asc" | "desc";
}

export async function filterProperties(filters: PropertyFilters) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];

  if (filters.minPrice !== undefined) {
    conditions.push(gte(properties.price, filters.minPrice));
  }

  if (filters.maxPrice !== undefined) {
    conditions.push(lte(properties.price, filters.maxPrice));
  }

  if (filters.bedrooms !== undefined) {
    conditions.push(gte(properties.bedrooms, filters.bedrooms));
  }

  if (filters.bathrooms !== undefined) {
    conditions.push(gte(properties.bathrooms, filters.bathrooms));
  }

  if (filters.minArea !== undefined) {
    conditions.push(gte(properties.area, filters.minArea));
  }

  if (filters.maxArea !== undefined) {
    conditions.push(lte(properties.area, filters.maxArea));
  }

  if (filters.city) {
    conditions.push(eq(properties.city, filters.city));
  }

  if (filters.neighborhood) {
    conditions.push(eq(properties.neighborhood, filters.neighborhood));
  }

  if (filters.propertyType) {
    conditions.push(eq(properties.propertyType, filters.propertyType as any));
  }

  if (filters.status) {
    conditions.push(eq(properties.status, filters.status as any));
  }

  // Floor filter for apartments
  if (filters.floor !== undefined) {
    if (filters.floor === 11) {
      // 10+ means floor >= 10
      conditions.push(gte(properties.floor, 10));
    } else {
      conditions.push(eq(properties.floor, filters.floor));
    }
  }

  if (filters.query) {
    const searchPattern = `%${filters.query}%`;
    conditions.push(
      or(
        like(properties.title, searchPattern),
        like(properties.description, searchPattern),
        like(properties.address, searchPattern),
        like(properties.city, searchPattern)
      )
    );
  }

  // Feature filters - search in the features text field
  if (filters.hasPiscina === true) {
    conditions.push(like(properties.features, '%piscina%'));
  }

  if (filters.hasJardin === true) {
    conditions.push(
      or(
        like(properties.features, '%jardín%'),
        like(properties.features, '%jardin%')
      )
    );
  }

  if (filters.hasParrillero === true) {
    conditions.push(
      or(
        like(properties.features, '%parrillero%'),
        like(properties.features, '%parrilla%'),
        like(properties.features, '%barbacoa%')
      )
    );
  }

  if (filters.hasGarage === true) {
    conditions.push(
      or(
        like(properties.features, '%garage%'),
        like(properties.features, '%garaje%'),
        like(properties.features, '%cochera%'),
        gte(properties.parking, 1)
      )
    );
  }

  // Rural filters
  if (filters.soilType) {
    conditions.push(eq(properties.soilType, filters.soilType as any));
  }

  if (filters.minHectares !== undefined) {
    conditions.push(gte(properties.hectares, filters.minHectares.toString()));
  }

  if (filters.maxHectares !== undefined) {
    conditions.push(lte(properties.hectares, filters.maxHectares.toString()));
  }

  if (filters.hasWater === true) {
    conditions.push(eq(properties.hasWater, true));
  }

  if (filters.hasElectricity === true) {
    conditions.push(eq(properties.hasElectricity, true));
  }

  if (filters.hasGas === true) {
    conditions.push(eq(properties.hasGas, true));
  }

  if (filters.hasInternet === true) {
    conditions.push(eq(properties.hasInternet, true));
  }

  if (filters.hasSewer === true) {
    conditions.push(eq(properties.hasSewage, true));
  }

  // Exclude deleted properties
  conditions.push(isNull(properties.deletedAt));

  // GPS location filter - calculate distance using Haversine formula
  const hasLocationFilter = filters.latitude !== undefined && 
                            filters.longitude !== undefined && 
                            filters.radius !== undefined;

  // Determine sort order
  const getOrderBy = () => {
    const sortOrder = filters.sortOrder || "desc";
    const sortFn = sortOrder === "asc" ? asc : desc;
    
    switch (filters.sortBy) {
      case "price":
        return sortFn(properties.price);
      case "area":
        return sortFn(properties.area);
      case "distance":
        // For distance sorting, we need to calculate it in the query
        if (hasLocationFilter) {
          return sql`(
            6371 * acos(
              cos(radians(${filters.latitude})) * cos(radians(CAST(${properties.latitude} AS DECIMAL(10,6)))) *
              cos(radians(CAST(${properties.longitude} AS DECIMAL(10,6))) - radians(${filters.longitude})) +
              sin(radians(${filters.latitude})) * sin(radians(CAST(${properties.latitude} AS DECIMAL(10,6))))
            )
          ) ${sortOrder === "asc" ? sql`ASC` : sql`DESC`}`;
        }
        return sortFn(properties.createdAt);
      case "date":
      default:
        return sortFn(properties.createdAt);
    }
  };

  // If location filter is active, filter by radius
  if (hasLocationFilter) {
    // Only include properties that have valid coordinates
    conditions.push(isNotNull(properties.latitude));
    conditions.push(isNotNull(properties.longitude));
    
    // Use Haversine formula to calculate distance and filter by radius
    const distanceCondition = sql`(
      6371 * acos(
        cos(radians(${filters.latitude})) * cos(radians(CAST(${properties.latitude} AS DECIMAL(10,6)))) *
        cos(radians(CAST(${properties.longitude} AS DECIMAL(10,6))) - radians(${filters.longitude})) +
        sin(radians(${filters.latitude})) * sin(radians(CAST(${properties.latitude} AS DECIMAL(10,6))))
      )
    ) <= ${filters.radius}`;
    conditions.push(distanceCondition);
  }

  if (conditions.length > 0) {
    return await db
      .select()
      .from(properties)
      .where(and(...conditions))
      .orderBy(getOrderBy());
  }

  return await db.select().from(properties).orderBy(getOrderBy());
}

// Get count of properties matching filters
export async function getPropertiesCount(filters: PropertyFilters): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const conditions = [];

  if (filters.propertyType) {
    conditions.push(eq(properties.propertyType, filters.propertyType as any));
  }

  if (filters.status) {
    conditions.push(eq(properties.status, filters.status as any));
  }

  if (filters.city) {
    conditions.push(eq(properties.city, filters.city));
  }

  if (filters.neighborhood) {
    conditions.push(eq(properties.neighborhood, filters.neighborhood));
  }

  // Exclude deleted properties
  conditions.push(isNull(properties.deletedAt));

  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(properties)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  return Number(result[0]?.count || 0);
}

export async function createProperty(data: InsertProperty) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(properties).values(data);
  return result;
}

export async function updateProperty(
  id: number,
  data: Partial<InsertProperty>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(properties).set(data).where(eq(properties.id, id));
}

export async function deleteProperty(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Soft delete - mark as deleted instead of removing
  return await db.update(properties).set({ deletedAt: new Date() }).where(eq(properties.id, id));
}

export async function restoreProperty(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(properties).set({ deletedAt: null }).where(eq(properties.id, id));
}

export async function permanentlyDeleteProperty(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(properties).where(eq(properties.id, id));
}

// Cleanup old deleted properties (older than specified days)
export async function cleanupOldDeletedProperties(retentionDays: number = 30): Promise<{ deletedCount: number; deletedIds: number[] }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

  // First, get the IDs of properties to be deleted for logging
  const toDelete = await db
    .select({ id: properties.id, title: properties.title })
    .from(properties)
    .where(
      and(
        isNotNull(properties.deletedAt),
        sql`${properties.deletedAt} < ${cutoffDate}`
      )
    );

  const deletedIds = toDelete.map(p => p.id);

  if (deletedIds.length > 0) {
    // Delete the properties permanently
    await db
      .delete(properties)
      .where(
        and(
          isNotNull(properties.deletedAt),
          sql`${properties.deletedAt} < ${cutoffDate}`
        )
      );
  }

  return { deletedCount: deletedIds.length, deletedIds };
}

export async function getDeletedProperties(filters?: {
  dateFilter?: "all" | "week" | "month";
  propertyType?: string;
  minPrice?: number;
  maxPrice?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [isNotNull(properties.deletedAt)];

  // Date filter
  if (filters?.dateFilter && filters.dateFilter !== "all") {
    const now = new Date();
    let dateLimit: Date;
    if (filters.dateFilter === "week") {
      dateLimit = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else {
      dateLimit = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
    conditions.push(sql`${properties.deletedAt} >= ${dateLimit}`);
  }

  // Property type filter
  if (filters?.propertyType) {
    conditions.push(sql`${properties.propertyType} = ${filters.propertyType}`);
  }

  // Price filters
  if (filters?.minPrice !== undefined) {
    conditions.push(sql`${properties.price} >= ${filters.minPrice}`);
  }
  if (filters?.maxPrice !== undefined) {
    conditions.push(sql`${properties.price} <= ${filters.maxPrice}`);
  }

  return await db
    .select()
    .from(properties)
    .where(and(...conditions))
    .orderBy(desc(properties.deletedAt));
}

export async function incrementPropertyViews(id: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(properties)
    .set({ views: sql`${properties.views} + 1` })
    .where(eq(properties.id, id));
}

export async function getDistinctCities() {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .selectDistinct({ city: properties.city })
    .from(properties)
    .orderBy(asc(properties.city));
  return result.map((r) => r.city);
}

export async function getDistinctNeighborhoods(city?: string) {
  const db = await getDb();
  if (!db) return [];

  if (city) {
    const result = await db
      .selectDistinct({ neighborhood: properties.neighborhood })
      .from(properties)
      .where(and(eq(properties.city, city), isNotNull(properties.neighborhood)))
      .orderBy(asc(properties.neighborhood));
    return result.map((r) => r.neighborhood).filter(Boolean) as string[];
  }

  const result = await db
    .selectDistinct({ neighborhood: properties.neighborhood })
    .from(properties)
    .where(isNotNull(properties.neighborhood))
    .orderBy(asc(properties.neighborhood));
  return result.map((r) => r.neighborhood).filter(Boolean) as string[];
}

// ============================================
// FAVORITES HELPERS
// ============================================

export async function addFavorite(userId: number, propertyId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `fav_${userId}_${propertyId}`;

  // Check if already exists
  const existing = await db
    .select()
    .from(favorites)
    .where(eq(favorites.uniqueId, uniqueId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  await db.insert(favorites).values({
    uniqueId,
    userId,
    propertyId,
  });

  return { uniqueId, userId, propertyId };
}

export async function removeFavorite(userId: number, propertyId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(favorites)
    .where(
      and(eq(favorites.userId, userId), eq(favorites.propertyId, propertyId))
    );
}

export async function getUserFavorites(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(favorites)
    .where(eq(favorites.userId, userId))
    .orderBy(desc(favorites.createdAt));
}

export async function isFavorite(userId: number, propertyId: number) {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(favorites)
    .where(
      and(eq(favorites.userId, userId), eq(favorites.propertyId, propertyId))
    )
    .limit(1);

  return result.length > 0;
}

export async function getUserFavoriteProperties(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const userFavorites = await db
    .select()
    .from(favorites)
    .where(eq(favorites.userId, userId));

  if (userFavorites.length === 0) return [];

  const propertyIds = userFavorites.map((f) => f.propertyId);
  const props = await db
    .select()
    .from(properties)
    .where(
      or(...propertyIds.map((id) => eq(properties.id, id)))
    );

  return props;
}

// ============================================
// NOTIFICATIONS HELPERS
// ============================================

export async function createNotification(data: Omit<InsertNotification, "uniqueId">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  await db.insert(notifications).values({
    ...data,
    uniqueId,
  });

  return uniqueId;
}

export async function getUserNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

export async function getUnreadNotificationCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select()
    .from(notifications)
    .where(
      and(eq(notifications.userId, userId), eq(notifications.isRead, false))
    );

  return result.length;
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.id, notificationId));
}

export async function markAllNotificationsAsRead(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.userId, userId));
}

export async function deleteNotification(notificationId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(notifications)
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, userId)
      )
    );
}

// ============================================
// NOTIFICATION PREFERENCES HELPERS
// ============================================

export async function getNotificationPreferences(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId))
    .limit(1);

  return result[0] || null;
}

export async function upsertNotificationPreferences(
  userId: number,
  data: Partial<InsertNotificationPreference>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getNotificationPreferences(userId);

  if (existing) {
    await db
      .update(notificationPreferences)
      .set(data)
      .where(eq(notificationPreferences.userId, userId));
  } else {
    await db.insert(notificationPreferences).values({
      userId,
      ...data,
    });
  }
}

// ============================================
// PRICE HISTORY HELPERS
// ============================================

export async function recordPriceChange(data: Omit<InsertPriceHistory, "uniqueId">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `price_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  await db.insert(priceHistory).values({
    ...data,
    uniqueId,
  });

  return uniqueId;
}

export async function getPropertyPriceHistory(propertyId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(priceHistory)
    .where(eq(priceHistory.propertyId, propertyId))
    .orderBy(desc(priceHistory.createdAt));
}

export async function getLatestPrice(propertyId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(priceHistory)
    .where(eq(priceHistory.propertyId, propertyId))
    .orderBy(desc(priceHistory.createdAt))
    .limit(1);

  return result[0] || null;
}

// ============================================
// WHATSAPP CLICKS HELPERS
// ============================================

export async function recordWhatsAppClick(data: Omit<InsertWhatsappClick, "uniqueId">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `click_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  await db.insert(whatsappClicks).values({
    ...data,
    uniqueId,
  });

  return uniqueId;
}

export async function getWhatsAppClicksByProperty(propertyId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(whatsappClicks)
    .where(eq(whatsappClicks.propertyId, propertyId))
    .orderBy(desc(whatsappClicks.createdAt));
}

export async function getWhatsAppClicksByAgent(agentId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(whatsappClicks)
    .where(eq(whatsappClicks.agentId, agentId))
    .orderBy(desc(whatsappClicks.createdAt));
}

export async function getWhatsAppClicksStats() {
  const db = await getDb();
  if (!db) return { total: 0, byProperty: [], byAgent: [] };

  const allClicks = await db.select().from(whatsappClicks);

  const byProperty: Record<number, number> = {};
  const byAgent: Record<number, number> = {};

  allClicks.forEach((click) => {
    byProperty[click.propertyId] = (byProperty[click.propertyId] || 0) + 1;
    byAgent[click.agentId] = (byAgent[click.agentId] || 0) + 1;
  });

  return {
    total: allClicks.length,
    byProperty: Object.entries(byProperty).map(([id, count]) => ({
      propertyId: parseInt(id),
      count,
    })),
    byAgent: Object.entries(byAgent).map(([id, count]) => ({
      agentId: parseInt(id),
      count,
    })),
  };
}

// ============================================
// SEARCH HISTORY HELPERS
// ============================================

export async function recordSearch(data: Omit<InsertSearchHistory, "uniqueId">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  await db.insert(searchHistory).values({
    ...data,
    uniqueId,
  });

  return uniqueId;
}

export async function getUserSearchHistory(userId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(searchHistory)
    .where(eq(searchHistory.userId, userId))
    .orderBy(desc(searchHistory.createdAt))
    .limit(limit);
}

// ============================================
// PROPERTY VIEWS HELPERS
// ============================================

export async function recordPropertyView(
  propertyId: number,
  userId?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `view_${propertyId}_${userId || "anon"}_${Date.now()}`;

  if (userId) {
    // Check if user already viewed this property
    const existing = await db
      .select()
      .from(propertyViews)
      .where(
        and(
          eq(propertyViews.userId, userId),
          eq(propertyViews.propertyId, propertyId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(propertyViews)
        .set({
          viewCount: sql`${propertyViews.viewCount} + 1`,
          lastViewedAt: new Date(),
        })
        .where(eq(propertyViews.id, existing[0].id));
      return;
    }
  }

  await db.insert(propertyViews).values({
    uniqueId,
    propertyId,
    userId,
  });

  // Also increment property views counter
  await incrementPropertyViews(propertyId);
}

export async function getUserRecentlyViewed(userId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];

  const views = await db
    .select()
    .from(propertyViews)
    .where(eq(propertyViews.userId, userId))
    .orderBy(desc(propertyViews.lastViewedAt))
    .limit(limit);

  if (views.length === 0) return [];

  const propertyIds = views.map((v) => v.propertyId);
  const props = await db
    .select()
    .from(properties)
    .where(
      or(...propertyIds.map((id) => eq(properties.id, id)))
    );

  return props;
}

// ============================================
// CONTACT MESSAGES HELPERS
// ============================================

export async function createContactMessage(data: Omit<InsertContactMessage, "uniqueId">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  await db.insert(contactMessages).values({
    ...data,
    uniqueId,
  });

  return uniqueId;
}

export async function getContactMessages(limit = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt))
    .limit(limit);
}

export async function markContactMessageAsRead(messageId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(contactMessages)
    .set({ isRead: true })
    .where(eq(contactMessages.id, messageId));
}

// ============================================
// PAYMENTS HELPERS
// ============================================

export async function createPayment(data: Omit<InsertPayment, "uniqueId">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  await db.insert(payments).values({
    ...data,
    uniqueId,
  });

  return uniqueId;
}

export async function updatePaymentStatus(
  paymentId: number,
  status: "pending" | "completed" | "failed" | "refunded",
  stripePaymentIntentId?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: Partial<InsertPayment> = { status };
  if (stripePaymentIntentId) {
    updateData.stripePaymentIntentId = stripePaymentIntentId;
  }

  await db.update(payments).set(updateData).where(eq(payments.id, paymentId));
}

export async function getUserPayments(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(payments)
    .where(eq(payments.userId, userId))
    .orderBy(desc(payments.createdAt));
}

export async function getPaymentById(paymentId: number | string) {
  const db = await getDb();
  if (!db) return null;

  // If paymentId is a string (uniqueId), search by uniqueId
  if (typeof paymentId === "string") {
    const result = await db
      .select()
      .from(payments)
      .where(eq(payments.uniqueId, paymentId))
      .limit(1);
    return result[0] || null;
  }

  // If paymentId is a number, search by id
  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.id, paymentId))
    .limit(1);

  return result[0] || null;
}

export async function getPaymentByUniqueId(uniqueId: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.uniqueId, uniqueId))
    .limit(1);

  return result[0] || null;
}

export async function getPaymentByStripeId(stripePaymentIntentId: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.stripePaymentIntentId, stripePaymentIntentId))
    .limit(1);

  return result[0] || null;
}

export async function getAllPayments(limit = 100) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(payments)
    .orderBy(desc(payments.createdAt))
    .limit(limit);
}

// ============================================
// ADMIN HELPERS
// ============================================

export async function getAdminStats() {
  const db = await getDb();
  if (!db)
    return {
      totalProperties: 0,
      totalUsers: 0,
      totalFavorites: 0,
      totalViews: 0,
      totalWhatsAppClicks: 0,
      totalPayments: 0,
    };

  const [
    propertiesResult,
    usersResult,
    favoritesResult,
    viewsResult,
    clicksResult,
    paymentsResult,
  ] = await Promise.all([
    db.select().from(properties),
    db.select().from(users),
    db.select().from(favorites),
    db.select().from(propertyViews),
    db.select().from(whatsappClicks),
    db.select().from(payments),
  ]);

  return {
    totalProperties: propertiesResult.length,
    totalUsers: usersResult.length,
    totalFavorites: favoritesResult.length,
    totalViews: viewsResult.length,
    totalWhatsAppClicks: clicksResult.length,
    totalPayments: paymentsResult.length,
  };
}

// ============================================
// PRICE CHANGE DETECTION
// ============================================

export async function detectPriceChanges() {
  const db = await getDb();
  if (!db) return [];

  // Get all properties with their latest recorded price
  const allProperties = await db.select().from(properties);
  const changes: Array<{
    propertyId: number;
    oldPrice: number;
    newPrice: number;
    changePercentage: number;
  }> = [];

  for (const property of allProperties) {
    const latestHistory = await getLatestPrice(property.id);

    if (latestHistory && latestHistory.newPrice !== property.price) {
      const oldPrice = latestHistory.newPrice;
      const newPrice = property.price;
      const changePercentage = ((newPrice - oldPrice) / oldPrice) * 100;

      // Record the price change
      await recordPriceChange({
        propertyId: property.id,
        oldPrice,
        newPrice,
        changePercentage: changePercentage.toFixed(2),
      });

      changes.push({
        propertyId: property.id,
        oldPrice,
        newPrice,
        changePercentage,
      });
    } else if (!latestHistory) {
      // Initialize price tracking for this property
      await recordPriceChange({
        propertyId: property.id,
        oldPrice: null,
        newPrice: property.price,
        changePercentage: null,
      });
    }
  }

  return changes;
}

export async function notifyUsersOfPriceChanges(
  changes: Array<{
    propertyId: number;
    oldPrice: number;
    newPrice: number;
    changePercentage: number;
  }>
) {
  const db = await getDb();
  if (!db) return;

  // Prepare data for email notifications
  const emailChanges: Array<{
    propertyId: number;
    oldPrice: number;
    newPrice: number;
    changePercentage: number;
    propertyTitle: string;
    propertyAddress: string;
  }> = [];

  for (const change of changes) {
    // Find users who have this property in favorites
    const userFavorites = await db
      .select()
      .from(favorites)
      .where(eq(favorites.propertyId, change.propertyId));

    for (const fav of userFavorites) {
      // Check user's notification preferences
      const prefs = await getNotificationPreferences(fav.userId);

      if (!prefs) continue;

      const isDecrease = change.changePercentage < 0;
      const isIncrease = change.changePercentage > 0;
      const absChange = Math.abs(change.changePercentage);

      // Check if change meets user's preferences
      const meetsTypePreference =
        prefs.priceChangeType === "both" ||
        (prefs.priceChangeType === "decrease" && isDecrease) ||
        (prefs.priceChangeType === "increase" && isIncrease);

      const meetsMinChange =
        absChange >= parseFloat(prefs.minChangePercentage || "0");

      if (meetsTypePreference && meetsMinChange) {
        const property = await getPropertyById(change.propertyId);
        if (!property) continue;

        const direction = isDecrease ? "bajó" : "subió";
        const title = `Cambio de precio: ${property.title}`;
        const message = `El precio ${direction} ${absChange.toFixed(1)}% - De $${change.oldPrice.toLocaleString()} a $${change.newPrice.toLocaleString()}`;

        await createNotification({
          userId: fav.userId,
          propertyId: change.propertyId,
          type: "price_change",
          title,
          message,
          metadata: {
            oldPrice: change.oldPrice,
            newPrice: change.newPrice,
            changePercentage: change.changePercentage,
          },
        });

        // Send push notification (async, don't wait)
        import("./push/pushService").then(({ sendPriceChangePushNotification }) => {
          sendPriceChangePushNotification(
            fav.userId,
            change.propertyId,
            property.title,
            change.oldPrice,
            change.newPrice,
            change.changePercentage
          ).catch(console.error);
        }).catch(console.error);

        // Send WhatsApp notification (async, don't wait)
        if (prefs.whatsappNotifications) {
          import("./whatsapp/notificationService").then(({ sendPriceChangeWhatsAppNotification }) => {
            sendPriceChangeWhatsAppNotification(
              fav.userId,
              change.propertyId,
              property.title,
              `${property.address}, ${property.city}`,
              change.oldPrice,
              change.newPrice,
              change.changePercentage
            ).catch(console.error);
          }).catch(console.error);
        }

        // Add to email changes list
        if (!emailChanges.find(ec => ec.propertyId === change.propertyId)) {
          emailChanges.push({
            ...change,
            propertyTitle: property.title,
            propertyAddress: `${property.address}, ${property.city}`,
          });
        }
      }
    }
  }

  // Send email notifications (async, don't wait)
  if (emailChanges.length > 0) {
    import("./email/priceChangeNotification").then(({ sendPriceChangeEmails }) => {
      sendPriceChangeEmails(emailChanges).catch(console.error);
    }).catch(console.error);
  }
}

// Get users with email notifications enabled for a property
export async function getUsersForEmailNotification(propertyId: number) {
  const db = await getDb();
  if (!db) return [];

  // Get users who have this property in favorites and have email notifications enabled
  const userFavorites = await db
    .select()
    .from(favorites)
    .where(eq(favorites.propertyId, propertyId));

  const usersToNotify = [];

  for (const fav of userFavorites) {
    const prefs = await getNotificationPreferences(fav.userId);
    if (prefs?.emailNotifications) {
      const user = await getUserById(fav.userId);
      if (user?.email) {
        usersToNotify.push(user);
      }
    }
  }

  return usersToNotify;
}


// ============================================
// FAVORITE FOLDERS HELPERS
// ============================================

export async function createFavoriteFolder(data: Omit<InsertFavoriteFolder, "uniqueId">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `folder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  await db.insert(favoriteFolders).values({
    ...data,
    uniqueId,
  });

  const result = await db
    .select()
    .from(favoriteFolders)
    .where(eq(favoriteFolders.uniqueId, uniqueId))
    .limit(1);

  return result[0];
}

export async function getUserFolders(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(favoriteFolders)
    .where(eq(favoriteFolders.userId, userId))
    .orderBy(asc(favoriteFolders.sortOrder), desc(favoriteFolders.createdAt));
}

export async function getFolderById(folderId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(favoriteFolders)
    .where(eq(favoriteFolders.id, folderId))
    .limit(1);

  return result[0] || null;
}

export async function updateFolder(
  folderId: number,
  userId: number,
  data: Partial<Pick<InsertFavoriteFolder, "name" | "description" | "color" | "icon" | "sortOrder">>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Verify ownership
  const folder = await getFolderById(folderId);
  if (!folder || folder.userId !== userId) {
    throw new Error("Folder not found or access denied");
  }

  await db
    .update(favoriteFolders)
    .set(data)
    .where(eq(favoriteFolders.id, folderId));

  return await getFolderById(folderId);
}

export async function deleteFolder(folderId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Verify ownership
  const folder = await getFolderById(folderId);
  if (!folder || folder.userId !== userId) {
    throw new Error("Folder not found or access denied");
  }

  // Delete all folder items first
  await db
    .delete(favoriteFolderItems)
    .where(eq(favoriteFolderItems.folderId, folderId));

  // Delete the folder
  await db
    .delete(favoriteFolders)
    .where(eq(favoriteFolders.id, folderId));
}

export async function addFavoriteToFolder(folderId: number, favoriteId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Verify folder ownership
  const folder = await getFolderById(folderId);
  if (!folder || folder.userId !== userId) {
    throw new Error("Folder not found or access denied");
  }

  // Verify favorite ownership
  const favorite = await db
    .select()
    .from(favorites)
    .where(and(eq(favorites.id, favoriteId), eq(favorites.userId, userId)))
    .limit(1);

  if (favorite.length === 0) {
    throw new Error("Favorite not found or access denied");
  }

  const uniqueId = `fi_${folderId}_${favoriteId}`;

  // Check if already exists
  const existing = await db
    .select()
    .from(favoriteFolderItems)
    .where(eq(favoriteFolderItems.uniqueId, uniqueId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  await db.insert(favoriteFolderItems).values({
    uniqueId,
    folderId,
    favoriteId,
  });

  return { uniqueId, folderId, favoriteId };
}

export async function removeFavoriteFromFolder(folderId: number, favoriteId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Verify folder ownership
  const folder = await getFolderById(folderId);
  if (!folder || folder.userId !== userId) {
    throw new Error("Folder not found or access denied");
  }

  await db
    .delete(favoriteFolderItems)
    .where(
      and(
        eq(favoriteFolderItems.folderId, folderId),
        eq(favoriteFolderItems.favoriteId, favoriteId)
      )
    );
}

export async function getFolderFavorites(folderId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];

  // Verify folder ownership
  const folder = await getFolderById(folderId);
  if (!folder || folder.userId !== userId) {
    return [];
  }

  // Get folder items
  const items = await db
    .select()
    .from(favoriteFolderItems)
    .where(eq(favoriteFolderItems.folderId, folderId))
    .orderBy(asc(favoriteFolderItems.sortOrder), desc(favoriteFolderItems.createdAt));

  if (items.length === 0) return [];

  // Get favorite IDs
  const favoriteIds = items.map((item) => item.favoriteId);

  // Get favorites
  const userFavorites = await db
    .select()
    .from(favorites)
    .where(or(...favoriteIds.map((id) => eq(favorites.id, id))));

  if (userFavorites.length === 0) return [];

  // Get properties
  const propertyIds = userFavorites.map((f) => f.propertyId);
  const props = await db
    .select()
    .from(properties)
    .where(or(...propertyIds.map((id) => eq(properties.id, id))));

  return props;
}

export async function getFavoritesByFolder(userId: number) {
  const db = await getDb();
  if (!db) return { unorganized: [], folders: [] };

  // Get all user favorites
  const userFavorites = await db
    .select()
    .from(favorites)
    .where(eq(favorites.userId, userId));

  // Get all folder items for this user's folders
  const userFolders = await getUserFolders(userId);
  const folderIds = userFolders.map((f) => f.id);

  let folderItems: { favoriteId: number; folderId: number }[] = [];
  if (folderIds.length > 0) {
    folderItems = await db
      .select({
        favoriteId: favoriteFolderItems.favoriteId,
        folderId: favoriteFolderItems.folderId,
      })
      .from(favoriteFolderItems)
      .where(or(...folderIds.map((id) => eq(favoriteFolderItems.folderId, id))));
  }

  // Find favorites that are not in any folder
  const organizedFavoriteIds = new Set(folderItems.map((item) => item.favoriteId));
  const unorganizedFavorites = userFavorites.filter((f) => !organizedFavoriteIds.has(f.id));

  // Get properties for unorganized favorites
  let unorganizedProperties: any[] = [];
  if (unorganizedFavorites.length > 0) {
    const propertyIds = unorganizedFavorites.map((f) => f.propertyId);
    unorganizedProperties = await db
      .select()
      .from(properties)
      .where(or(...propertyIds.map((id) => eq(properties.id, id))));
  }

  // Build folders with their properties
  const foldersWithProperties = await Promise.all(
    userFolders.map(async (folder) => {
      const folderFavoriteIds = folderItems
        .filter((item) => item.folderId === folder.id)
        .map((item) => item.favoriteId);

      const folderFavorites = userFavorites.filter((f) =>
        folderFavoriteIds.includes(f.id)
      );

      let folderProperties: any[] = [];
      if (folderFavorites.length > 0) {
        const propertyIds = folderFavorites.map((f) => f.propertyId);
        folderProperties = await db
          .select()
          .from(properties)
          .where(or(...propertyIds.map((id) => eq(properties.id, id))));
      }

      return {
        ...folder,
        properties: folderProperties,
        count: folderProperties.length,
      };
    })
  );

  return {
    unorganized: unorganizedProperties,
    folders: foldersWithProperties,
  };
}

export async function getFavoriteIdByPropertyId(userId: number, propertyId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.propertyId, propertyId)))
    .limit(1);

  return result[0]?.id || null;
}

export async function getFavoriteFoldersByFavoriteId(favoriteId: number) {
  const db = await getDb();
  if (!db) return [];

  const items = await db
    .select()
    .from(favoriteFolderItems)
    .where(eq(favoriteFolderItems.favoriteId, favoriteId));

  if (items.length === 0) return [];

  const folderIds = items.map((item) => item.folderId);
  const folders = await db
    .select()
    .from(favoriteFolders)
    .where(or(...folderIds.map((id) => eq(favoriteFolders.id, id))));

  return folders;
}

// ============================================
// CITIES HELPERS
// ============================================

export async function getAllCities() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(cities)
    .where(eq(cities.isActive, true))
    .orderBy(asc(cities.name));
}

export async function getCityById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(cities)
    .where(eq(cities.id, id))
    .limit(1);

  return result[0] || null;
}

export async function createCity(data: InsertCity) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(cities).values(data);
  return result;
}

export async function updateCity(id: number, data: Partial<InsertCity>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(cities).set(data).where(eq(cities.id, id));
}

export async function deleteCity(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Soft delete by setting isActive to false
  return await db.update(cities).set({ isActive: false }).where(eq(cities.id, id));
}

// ============================================
// NEIGHBORHOODS HELPERS
// ============================================

export async function getNeighborhoodsByCity(cityId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(neighborhoods)
    .where(and(eq(neighborhoods.cityId, cityId), eq(neighborhoods.isActive, true)))
    .orderBy(asc(neighborhoods.name));
}

export async function getAllNeighborhoods() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(neighborhoods)
    .where(eq(neighborhoods.isActive, true))
    .orderBy(asc(neighborhoods.name));
}

export async function getNeighborhoodById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(neighborhoods)
    .where(eq(neighborhoods.id, id))
    .limit(1);

  return result[0] || null;
}

export async function createNeighborhood(data: InsertNeighborhood) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(neighborhoods).values(data);
  return result;
}

export async function updateNeighborhood(id: number, data: Partial<InsertNeighborhood>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(neighborhoods).set(data).where(eq(neighborhoods.id, id));
}

export async function deleteNeighborhood(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Soft delete by setting isActive to false
  return await db.update(neighborhoods).set({ isActive: false }).where(eq(neighborhoods.id, id));
}

// ============================================
// USER MANAGEMENT HELPERS
// ============================================

export async function getAllUsers(filters?: {
  role?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions: any[] = [];

  if (filters?.role) {
    conditions.push(eq(users.role, filters.role as any));
  }

  if (filters?.search) {
    conditions.push(
      or(
        like(users.name, `%${filters.search}%`),
        like(users.email, `%${filters.search}%`)
      )
    );
  }

  let query = db
    .select({
      id: users.id,
      openId: users.openId,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      lastSignedIn: users.lastSignedIn,
    })
    .from(users);

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  query = query.orderBy(desc(users.createdAt)) as any;

  if (filters?.limit) {
    query = query.limit(filters.limit) as any;
  }

  if (filters?.offset) {
    query = query.offset(filters.offset) as any;
  }

  return await query;
}

export async function getUserDetails(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select({
      id: users.id,
      openId: users.openId,
      name: users.name,
      email: users.email,
      role: users.role,
      whatsappPhone: users.whatsappPhone,
      createdAt: users.createdAt,
      lastSignedIn: users.lastSignedIn,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  return result[0] || null;
}

export async function updateUserRole(userId: number, role: "user" | "agent" | "team_leader" | "admin") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ role }).where(eq(users.id, userId));
  return await getUserDetails(userId);
}

export async function getUsersCount(role?: string) {
  const db = await getDb();
  if (!db) return 0;

  let query = db.select({ count: sql<number>`count(*)` }).from(users);

  if (role) {
    query = query.where(eq(users.role, role as any)) as any;
  }

  const result = await query;
  return result[0]?.count || 0;
}

// Get total user count (public - for marketing)
export async function getUserCount(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const result = await db.select({ count: sql<number>`count(*)` }).from(users);
  return result[0]?.count || 0;
}

export async function getUsersByRole(role: "user" | "agent" | "admin") {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(users)
    .where(eq(users.role, role))
    .orderBy(asc(users.name));
}

export async function getAgents() {
  return await getUsersByRole("agent");
}

export async function getAdmins() {
  return await getUsersByRole("admin");
}


// ============================================
// SAVED SEARCHES HELPERS
// ============================================

export async function createSavedSearch(data: Omit<InsertSavedSearch, "uniqueId">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const uniqueId = `ss_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  await db.insert(savedSearches).values({ ...data, uniqueId });
  return uniqueId;
}

export async function getUserSavedSearches(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(savedSearches)
    .where(eq(savedSearches.userId, userId))
    .orderBy(desc(savedSearches.lastUsedAt), desc(savedSearches.createdAt));
}

export async function getSavedSearchById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const results = await db
    .select()
    .from(savedSearches)
    .where(eq(savedSearches.id, id));
  return results[0] || null;
}

export async function updateSavedSearch(
  id: number,
  userId: number,
  data: Partial<InsertSavedSearch>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(savedSearches)
    .set(data)
    .where(and(eq(savedSearches.id, id), eq(savedSearches.userId, userId)));
}

export async function deleteSavedSearch(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .delete(savedSearches)
    .where(and(eq(savedSearches.id, id), eq(savedSearches.userId, userId)));
}

export async function updateSavedSearchLastUsed(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(savedSearches)
    .set({ lastUsedAt: new Date() })
    .where(and(eq(savedSearches.id, id), eq(savedSearches.userId, userId)));
}

// Get all saved searches with notifications enabled
export async function getSavedSearchesWithNotifications() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(savedSearches)
    .where(eq(savedSearches.notifyOnNewMatch, true));
}

// Toggle notification setting for a saved search
export async function toggleSavedSearchNotification(id: number, userId: number, enabled: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(savedSearches)
    .set({ notifyOnNewMatch: enabled })
    .where(and(eq(savedSearches.id, id), eq(savedSearches.userId, userId)));
}

// ============================================
// USER PROFILE HELPERS
// ============================================

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select({
      id: users.id,
      openId: users.openId,
      name: users.name,
      email: users.email,
      role: users.role,
      whatsappPhone: users.whatsappPhone,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
      lastSignedIn: users.lastSignedIn,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function updateUserProfile(
  userId: number,
  data: {
    name?: string | null;
    email?: string | null;
    whatsappPhone?: string | null;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: Record<string, unknown> = {};
  
  if (data.name !== undefined) {
    updateData.name = data.name;
  }
  if (data.email !== undefined) {
    updateData.email = data.email;
  }
  if (data.whatsappPhone !== undefined) {
    updateData.whatsappPhone = data.whatsappPhone;
  }

  if (Object.keys(updateData).length === 0) {
    return;
  }

  await db.update(users).set(updateData).where(eq(users.id, userId));
}


// ============================================
// SIMILAR PROPERTIES HELPERS
// ============================================

export async function getSimilarProperties(propertyId: number, limit: number = 4) {
  const db = await getDb();
  if (!db) return [];

  // First, get the current property to find similar ones
  const currentProperty = await db
    .select()
    .from(properties)
    .where(eq(properties.id, propertyId))
    .limit(1);

  if (!currentProperty || currentProperty.length === 0) {
    return [];
  }

  const property = currentProperty[0];

  // Find similar properties based on:
  // 1. Same property type
  // 2. Same status (venta/alquiler)
  // 3. Exclude the current property
  // 4. Not in trash
  // Priority: same city > same property type > same status
  const similarProperties = await db
    .select({
      id: properties.id,
      title: properties.title,
      propertyType: properties.propertyType,
      status: properties.status,
      price: properties.price,
      currency: properties.currency,
      city: properties.city,
      neighborhood: properties.neighborhood,
      bedrooms: properties.bedrooms,
      bathrooms: properties.bathrooms,
      area: properties.area,
      images: properties.images,
      featured: properties.featured,
    })
    .from(properties)
    .where(
      and(
        ne(properties.id, propertyId),
        isNull(properties.deletedAt),
        or(
          // Same type and status (best match)
          and(
            eq(properties.propertyType, property.propertyType),
            eq(properties.status, property.status)
          ),
          // Same status only
          eq(properties.status, property.status)
        )
      )
    )
    .orderBy(
      // Prioritize: same city, then featured, then by creation date
      sql`CASE WHEN ${properties.city} = ${property.city} THEN 0 ELSE 1 END`,
      sql`CASE WHEN ${properties.propertyType} = ${property.propertyType} THEN 0 ELSE 1 END`,
      desc(properties.featured),
      desc(properties.createdAt)
    )
    .limit(limit);

  return similarProperties;
}


// ============================================
// SEARCH AUTOCOMPLETE HELPERS
// ============================================

export async function getSearchSuggestions(query: string, limit: number = 10) {
  const db = await getDb();
  if (!db) return { cities: [], neighborhoods: [] };

  const searchTerm = `%${query.toLowerCase()}%`;

  // Get matching cities with property count
  const matchingCities = await db
    .select({
      id: cities.id,
      name: cities.name,
      type: sql<string>`'city'`.as('type'),
    })
    .from(cities)
    .where(
      and(
        eq(cities.isActive, true),
        like(sql`LOWER(${cities.name})`, searchTerm)
      )
    )
    .orderBy(asc(cities.name))
    .limit(limit);

  // Get property counts by operation type for each city
  const citiesWithCounts = await Promise.all(
    matchingCities.map(async (city) => {
      // Count properties for sale (Venta)
      const saleCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(properties)
        .where(
          and(
            eq(properties.city, city.name),
            eq(properties.status, 'venta'),
            isNull(properties.deletedAt)
          )
        );
      
      // Count properties for rent (Alquiler)
      const rentCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(properties)
        .where(
          and(
            eq(properties.city, city.name),
            eq(properties.status, 'alquiler'),
            isNull(properties.deletedAt)
          )
        );
      
      // Count properties for temporary rent (Alquiler Temporal)
      const tempRentCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(properties)
        .where(
          and(
            eq(properties.city, city.name),
            eq(properties.status, 'alquiler_temporal'),
            isNull(properties.deletedAt)
          )
        );
      
      // Count projects (Proyecto)
      const projectCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(properties)
        .where(
          and(
            eq(properties.city, city.name),
            eq(properties.status, 'proyecto'),
            isNull(properties.deletedAt)
          )
        );
      
      const forSale = saleCount[0]?.count || 0;
      const forRent = rentCount[0]?.count || 0;
      const forTempRent = tempRentCount[0]?.count || 0;
      const forProject = projectCount[0]?.count || 0;
      
      return {
        ...city,
        propertyCount: forSale + forRent + forTempRent + forProject,
        forSale,
        forRent,
        forTempRent,
        forProject,
      };
    })
  );

  // Get matching neighborhoods with their city names
  const matchingNeighborhoods = await db
    .select({
      id: neighborhoods.id,
      name: neighborhoods.name,
      cityId: neighborhoods.cityId,
      cityName: cities.name,
      type: sql<string>`'neighborhood'`.as('type'),
    })
    .from(neighborhoods)
    .innerJoin(cities, eq(neighborhoods.cityId, cities.id))
    .where(
      and(
        eq(neighborhoods.isActive, true),
        like(sql`LOWER(${neighborhoods.name})`, searchTerm)
      )
    )
    .orderBy(asc(neighborhoods.name))
    .limit(limit);

  // Get property counts by operation type for each neighborhood
  const neighborhoodsWithCounts = await Promise.all(
    matchingNeighborhoods.map(async (neighborhood) => {
      // Count properties for sale (Venta)
      const saleCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(properties)
        .where(
          and(
            eq(properties.neighborhood, neighborhood.name),
            eq(properties.status, 'venta'),
            isNull(properties.deletedAt)
          )
        );
      
      // Count properties for rent (Alquiler)
      const rentCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(properties)
        .where(
          and(
            eq(properties.neighborhood, neighborhood.name),
            eq(properties.status, 'alquiler'),
            isNull(properties.deletedAt)
          )
        );
      
      // Count properties for temporary rent (Alquiler Temporal)
      const tempRentCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(properties)
        .where(
          and(
            eq(properties.neighborhood, neighborhood.name),
            eq(properties.status, 'alquiler_temporal'),
            isNull(properties.deletedAt)
          )
        );
      
      // Count projects (Proyecto)
      const projectCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(properties)
        .where(
          and(
            eq(properties.neighborhood, neighborhood.name),
            eq(properties.status, 'proyecto'),
            isNull(properties.deletedAt)
          )
        );
      
      const forSale = saleCount[0]?.count || 0;
      const forRent = rentCount[0]?.count || 0;
      const forTempRent = tempRentCount[0]?.count || 0;
      const forProject = projectCount[0]?.count || 0;
      
      return {
        ...neighborhood,
        propertyCount: forSale + forRent + forTempRent + forProject,
        forSale,
        forRent,
        forTempRent,
        forProject,
      };
    })
  );

  return {
    cities: citiesWithCounts,
    neighborhoods: neighborhoodsWithCounts,
  };
}


// ============================================
// USER MANAGEMENT HELPERS
// ============================================

export interface UserManagementFilters {
  role?: "user" | "agent" | "team_leader" | "admin";
  search?: string;
  sortBy?: "name" | "email" | "createdAt" | "lastSignedIn";
  sortOrder?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export async function getUsers(filters: UserManagementFilters = {}) {
  const db = await getDb();
  if (!db) return { users: [], total: 0 };

  const page = filters.page || 1;
  const pageSize = filters.pageSize || 10;
  const offset = (page - 1) * pageSize;

  const conditions: any[] = [];

  if (filters.role) {
    conditions.push(eq(users.role, filters.role));
  }

  if (filters.search) {
    const searchTerm = `%${filters.search.toLowerCase()}%`;
    conditions.push(
      or(
        like(sql`LOWER(${users.name})`, searchTerm),
        like(sql`LOWER(${users.email})`, searchTerm)
      )
    );
  }

  // Get total count
  let countQuery = db.select({ count: sql<number>`count(*)` }).from(users);
  if (conditions.length > 0) {
    countQuery = countQuery.where(and(...conditions)) as any;
  }
  const countResult = await countQuery;
  const total = countResult[0]?.count || 0;

  // Get users with pagination
  let query = db
    .select({
      id: users.id,
      openId: users.openId,
      name: users.name,
      email: users.email,
      role: users.role,
      whatsappPhone: users.whatsappPhone,
      createdAt: users.createdAt,
      lastSignedIn: users.lastSignedIn,
    })
    .from(users);

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  // Apply sorting
  const sortBy = filters.sortBy || "createdAt";
  const sortOrder = filters.sortOrder || "desc";
  
  if (sortBy === "name") {
    query = (sortOrder === "asc" 
      ? query.orderBy(asc(users.name)) 
      : query.orderBy(desc(users.name))) as any;
  } else if (sortBy === "email") {
    query = (sortOrder === "asc" 
      ? query.orderBy(asc(users.email)) 
      : query.orderBy(desc(users.email))) as any;
  } else if (sortBy === "lastSignedIn") {
    query = (sortOrder === "asc" 
      ? query.orderBy(asc(users.lastSignedIn)) 
      : query.orderBy(desc(users.lastSignedIn))) as any;
  } else {
    query = (sortOrder === "asc" 
      ? query.orderBy(asc(users.createdAt)) 
      : query.orderBy(desc(users.createdAt))) as any;
  }

  query = query.limit(pageSize).offset(offset) as any;

  const usersList = await query;

  return {
    users: usersList,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getUserStats() {
  const db = await getDb();
  if (!db) return { total: 0, admins: 0, agents: 0, teamLeaders: 0, users: 0, newThisMonth: 0 };

  const totalResult = await db.select({ count: sql<number>`count(*)` }).from(users);
  const total = totalResult[0]?.count || 0;

  const adminResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(eq(users.role, "admin"));
  const admins = adminResult[0]?.count || 0;

  const teamLeaderResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(eq(users.role, "team_leader"));
  const teamLeaders = teamLeaderResult[0]?.count || 0;

  const agentResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(eq(users.role, "agent"));
  const agents = agentResult[0]?.count || 0;

  const userResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(eq(users.role, "user"));
  const usersCount = userResult[0]?.count || 0;

  // Users created this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const newThisMonthResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(sql`${users.createdAt} >= ${startOfMonth}`);
  const newThisMonth = newThisMonthResult[0]?.count || 0;

  return {
    total,
    admins,
    teamLeaders,
    agents,
    users: usersCount,
    newThisMonth,
  };
}

export async function createUser(data: {
  name: string;
  email: string;
  role: "user" | "agent" | "team_leader" | "admin";
  whatsappPhone?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Generate a unique openId for manually created users
  const openId = `manual_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

  const result = await db.insert(users).values({
    openId,
    name: data.name,
    email: data.email,
    role: data.role,
    whatsappPhone: data.whatsappPhone || null,
    loginMethod: "manual",
  });

  const insertId = (result as any)[0]?.insertId;
  if (insertId) {
    return await getUserDetails(insertId);
  }
  return null;
}

export async function deleteUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Delete related data first
  await db.delete(favorites).where(eq(favorites.userId, userId));
  await db.delete(notifications).where(eq(notifications.userId, userId));
  await db.delete(notificationPreferences).where(eq(notificationPreferences.userId, userId));
  await db.delete(searchHistory).where(eq(searchHistory.userId, userId));
  await db.delete(propertyViews).where(eq(propertyViews.userId, userId));
  await db.delete(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  await db.delete(savedSearches).where(eq(savedSearches.userId, userId));
  await db.delete(favoriteFolderItems).where(
    sql`${favoriteFolderItems.folderId} IN (SELECT id FROM ${favoriteFolders} WHERE userId = ${userId})`
  );
  await db.delete(favoriteFolders).where(eq(favoriteFolders.userId, userId));

  // Finally delete the user
  await db.delete(users).where(eq(users.id, userId));
}

export async function updateUserDetails(
  userId: number,
  data: {
    name?: string;
    email?: string;
    role?: "user" | "agent" | "team_leader" | "admin";
    whatsappPhone?: string;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.role !== undefined) updateData.role = data.role;
  if (data.whatsappPhone !== undefined) updateData.whatsappPhone = data.whatsappPhone;

  if (Object.keys(updateData).length > 0) {
    await db.update(users).set(updateData).where(eq(users.id, userId));
  }

  return await getUserDetails(userId);
}

// ============================================
// TEAM LEADER FUNCTIONS
// ============================================

export async function getTeamLeaders() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(users)
    .where(eq(users.role, "team_leader"));
}

export async function assignAgentToTeamLeader(agentId: number, teamLeaderId: number | null) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({ teamLeaderId })
    .where(eq(users.id, agentId));
}

export async function getTeamMembers(teamLeaderId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      whatsappPhone: users.whatsappPhone,
      createdAt: users.createdAt,
      lastSignedIn: users.lastSignedIn,
    })
    .from(users)
    .where(eq(users.teamLeaderId, teamLeaderId));
}

export async function getTeamStats(teamLeaderId: number) {
  const db = await getDb();
  if (!db) return {
    totalMembers: 0,
    totalProperties: 0,
    totalViews: 0,
    totalFavorites: 0,
    totalWhatsappClicks: 0,
    propertiesByStatus: {},
    memberStats: [],
  };

  // Get team members
  const teamMembers = await getTeamMembers(teamLeaderId);
  const memberIds = teamMembers.map(m => m.id);

  if (memberIds.length === 0) {
    return {
      totalMembers: 0,
      totalProperties: 0,
      totalViews: 0,
      totalFavorites: 0,
      totalWhatsappClicks: 0,
      propertiesByStatus: {},
      memberStats: [],
    };
  }

  // Get total properties by team members
  const propertiesResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(properties)
    .where(inArray(properties.agentId, memberIds));
  const totalProperties = propertiesResult[0]?.count || 0;

  // Get properties by status
  const propertiesByStatusResult = await db
    .select({
      status: properties.status,
      count: sql<number>`count(*)`,
    })
    .from(properties)
    .where(inArray(properties.agentId, memberIds))
    .groupBy(properties.status);

  const propertiesByStatus: Record<string, number> = {};
  propertiesByStatusResult.forEach(r => {
    propertiesByStatus[r.status] = r.count;
  });

  // Get total views on team properties
  const viewsResult = await db
    .select({ total: sql<number>`sum(${properties.views})` })
    .from(properties)
    .where(inArray(properties.agentId, memberIds));
  const totalViews = viewsResult[0]?.total || 0;

  // Get total favorites on team properties
  const teamPropertyIds = await db
    .select({ id: properties.id })
    .from(properties)
    .where(inArray(properties.agentId, memberIds));
  
  let totalFavorites = 0;
  if (teamPropertyIds.length > 0) {
    const favoritesResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(favorites)
      .where(inArray(favorites.propertyId, teamPropertyIds.map(p => p.id)));
    totalFavorites = favoritesResult[0]?.count || 0;
  }

  // Get total WhatsApp clicks
  let totalWhatsappClicks = 0;
  if (teamPropertyIds.length > 0) {
    const clicksResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(whatsappClicks)
      .where(inArray(whatsappClicks.propertyId, teamPropertyIds.map(p => p.id)));
    totalWhatsappClicks = clicksResult[0]?.count || 0;
  }

  // Get stats per member
  const memberStats = await Promise.all(
    teamMembers.map(async (member) => {
      const memberPropertiesResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(properties)
        .where(eq(properties.agentId, member.id));
      
      const memberViewsResult = await db
        .select({ total: sql<number>`sum(${properties.views})` })
        .from(properties)
        .where(eq(properties.agentId, member.id));

      const memberPropertyIds = await db
        .select({ id: properties.id })
        .from(properties)
        .where(eq(properties.agentId, member.id));

      let memberFavorites = 0;
      let memberClicks = 0;
      if (memberPropertyIds.length > 0) {
        const favResult = await db
          .select({ count: sql<number>`count(*)` })
          .from(favorites)
          .where(inArray(favorites.propertyId, memberPropertyIds.map(p => p.id)));
        memberFavorites = favResult[0]?.count || 0;

        const clickResult = await db
          .select({ count: sql<number>`count(*)` })
          .from(whatsappClicks)
          .where(inArray(whatsappClicks.propertyId, memberPropertyIds.map(p => p.id)));
        memberClicks = clickResult[0]?.count || 0;
      }

      return {
        id: member.id,
        name: member.name,
        email: member.email,
        properties: memberPropertiesResult[0]?.count || 0,
        views: memberViewsResult[0]?.total || 0,
        favorites: memberFavorites,
        whatsappClicks: memberClicks,
        lastSignedIn: member.lastSignedIn,
      };
    })
  );

  return {
    totalMembers: teamMembers.length,
    totalProperties,
    totalViews,
    totalFavorites,
    totalWhatsappClicks,
    propertiesByStatus,
    memberStats,
  };
}

export async function getTeamProperties(teamLeaderId: number, filters?: {
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  const db = await getDb();
  if (!db) return { properties: [], total: 0 };

  const teamMembers = await getTeamMembers(teamLeaderId);
  const memberIds = teamMembers.map(m => m.id);

  if (memberIds.length === 0) {
    return { properties: [], total: 0 };
  }

  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 10;
  const offset = (page - 1) * pageSize;

  const conditions = [inArray(properties.agentId, memberIds)];
  
  if (filters?.status) {
    conditions.push(eq(properties.status, filters.status as any));
  }

  const totalResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(properties)
    .where(and(...conditions));
  const total = totalResult[0]?.count || 0;

  const result = await db
    .select({
      id: properties.id,
      title: properties.title,
      propertyType: properties.propertyType,
      status: properties.status,
      price: properties.price,
      currency: properties.currency,
      city: properties.city,
      neighborhood: properties.neighborhood,
      views: properties.views,
      agentId: properties.agentId,
      createdAt: properties.createdAt,
      images: properties.images,
    })
    .from(properties)
    .where(and(...conditions))
    .orderBy(desc(properties.createdAt))
    .limit(pageSize)
    .offset(offset);

  // Add agent names
  const propertiesWithAgents = await Promise.all(
    result.map(async (prop) => {
      const agent = teamMembers.find(m => m.id === prop.agentId);
      return {
        ...prop,
        agentName: agent?.name || "Desconocido",
      };
    })
  );

  return { properties: propertiesWithAgents, total };
}


// ============================================
// TEAM GOALS FUNCTIONS
// ============================================

export async function createTeamGoal(data: {
  teamLeaderId: number;
  month: number;
  year: number;
  goalType: "sales" | "rentals" | "contacts" | "properties";
  targetValue: number;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `goal_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  
  await db.insert(teamGoals).values({
    uniqueId,
    teamLeaderId: data.teamLeaderId,
    month: data.month,
    year: data.year,
    goalType: data.goalType,
    targetValue: data.targetValue,
    currentValue: 0,
    notes: data.notes || null,
  });

  return uniqueId;
}

export async function getTeamGoals(teamLeaderId: number, month?: number, year?: number) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(teamGoals.teamLeaderId, teamLeaderId)];
  
  if (month !== undefined) {
    conditions.push(eq(teamGoals.month, month));
  }
  if (year !== undefined) {
    conditions.push(eq(teamGoals.year, year));
  }

  return await db
    .select()
    .from(teamGoals)
    .where(and(...conditions))
    .orderBy(desc(teamGoals.year), desc(teamGoals.month));
}

export async function updateTeamGoal(goalId: number, data: {
  targetValue?: number;
  currentValue?: number;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = {};
  if (data.targetValue !== undefined) updateData.targetValue = data.targetValue;
  if (data.currentValue !== undefined) updateData.currentValue = data.currentValue;
  if (data.notes !== undefined) updateData.notes = data.notes;

  if (Object.keys(updateData).length > 0) {
    await db.update(teamGoals).set(updateData).where(eq(teamGoals.id, goalId));
  }
}

export async function deleteTeamGoal(goalId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(teamGoals).where(eq(teamGoals.id, goalId));
}

export async function calculateTeamGoalProgress(teamLeaderId: number, month: number, year: number) {
  const db = await getDb();
  if (!db) return {};

  // Get team members
  const teamMembers = await getTeamMembers(teamLeaderId);
  const memberIds = teamMembers.map(m => m.id);

  if (memberIds.length === 0) {
    return { sales: 0, rentals: 0, contacts: 0, properties: 0 };
  }

  // Calculate date range for the month
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  // Count sales (vendido status)
  const salesResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(properties)
    .where(
      and(
        inArray(properties.agentId, memberIds),
        eq(properties.status, "vendido"),
        gte(properties.updatedAt, startDate),
        lte(properties.updatedAt, endDate)
      )
    );
  const sales = salesResult[0]?.count || 0;

  // Count rentals (alquilado status)
  const rentalsResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(properties)
    .where(
      and(
        inArray(properties.agentId, memberIds),
        eq(properties.status, "alquilado"),
        gte(properties.updatedAt, startDate),
        lte(properties.updatedAt, endDate)
      )
    );
  const rentals = rentalsResult[0]?.count || 0;

  // Count WhatsApp contacts
  const contactsResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(whatsappClicks)
    .where(
      and(
        inArray(whatsappClicks.agentId, memberIds),
        gte(whatsappClicks.createdAt, startDate),
        lte(whatsappClicks.createdAt, endDate)
      )
    );
  const contacts = contactsResult[0]?.count || 0;

  // Count new properties
  const propertiesResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(properties)
    .where(
      and(
        inArray(properties.agentId, memberIds),
        gte(properties.createdAt, startDate),
        lte(properties.createdAt, endDate)
      )
    );
  const newProperties = propertiesResult[0]?.count || 0;

  return { sales, rentals, contacts, properties: newProperties };
}

// ============================================
// TEAM MESSAGES FUNCTIONS
// ============================================

export async function sendTeamMessage(data: {
  senderId: number;
  receiverId: number;
  message: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const uniqueId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  
  await db.insert(teamMessages).values({
    uniqueId,
    senderId: data.senderId,
    receiverId: data.receiverId,
    message: data.message,
    isRead: false,
  });

  return uniqueId;
}

export async function getConversation(userId1: number, userId2: number, limit: number = 50, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(teamMessages)
    .where(
      or(
        and(eq(teamMessages.senderId, userId1), eq(teamMessages.receiverId, userId2)),
        and(eq(teamMessages.senderId, userId2), eq(teamMessages.receiverId, userId1))
      )
    )
    .orderBy(desc(teamMessages.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getConversationList(userId: number) {
  const db = await getDb();
  if (!db) return [];

  // Get all unique conversation partners
  const sentTo = await db
    .selectDistinct({ partnerId: teamMessages.receiverId })
    .from(teamMessages)
    .where(eq(teamMessages.senderId, userId));

  const receivedFrom = await db
    .selectDistinct({ partnerId: teamMessages.senderId })
    .from(teamMessages)
    .where(eq(teamMessages.receiverId, userId));

  const partnerIds = Array.from(new Set([
    ...sentTo.map(r => r.partnerId),
    ...receivedFrom.map(r => r.partnerId)
  ]));

  if (partnerIds.length === 0) return [];

  // Get partner details and last message
  const conversations = await Promise.all(
    partnerIds.map(async (partnerId) => {
      const partner = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
        })
        .from(users)
        .where(eq(users.id, partnerId))
        .limit(1);

      const lastMessage = await db
        .select()
        .from(teamMessages)
        .where(
          or(
            and(eq(teamMessages.senderId, userId), eq(teamMessages.receiverId, partnerId)),
            and(eq(teamMessages.senderId, partnerId), eq(teamMessages.receiverId, userId))
          )
        )
        .orderBy(desc(teamMessages.createdAt))
        .limit(1);

      const unreadCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(teamMessages)
        .where(
          and(
            eq(teamMessages.senderId, partnerId),
            eq(teamMessages.receiverId, userId),
            eq(teamMessages.isRead, false)
          )
        );

      return {
        partner: partner[0] || null,
        lastMessage: lastMessage[0] || null,
        unreadCount: unreadCount[0]?.count || 0,
      };
    })
  );

  // Sort by last message date
  return conversations
    .filter(c => c.partner !== null)
    .sort((a, b) => {
      const dateA = a.lastMessage?.createdAt?.getTime() || 0;
      const dateB = b.lastMessage?.createdAt?.getTime() || 0;
      return dateB - dateA;
    });
}

export async function markMessagesAsRead(senderId: number, receiverId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(teamMessages)
    .set({ isRead: true, readAt: new Date() })
    .where(
      and(
        eq(teamMessages.senderId, senderId),
        eq(teamMessages.receiverId, receiverId),
        eq(teamMessages.isRead, false)
      )
    );
}

export async function getUnreadMessageCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(teamMessages)
    .where(
      and(
        eq(teamMessages.receiverId, userId),
        eq(teamMessages.isRead, false)
      )
    );

  return result[0]?.count || 0;
}

// ============================================
// TEAM REPORT DATA
// ============================================

export async function getTeamReportData(teamLeaderId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return null;

  const teamMembers = await getTeamMembers(teamLeaderId);
  const memberIds = teamMembers.map(m => m.id);

  if (memberIds.length === 0) {
    return {
      teamLeader: null,
      members: [],
      summary: {
        totalProperties: 0,
        totalViews: 0,
        totalFavorites: 0,
        totalContacts: 0,
        sales: 0,
        rentals: 0,
      },
      period: { startDate, endDate },
    };
  }

  // Get team leader info
  const teamLeader = await db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(eq(users.id, teamLeaderId))
    .limit(1);

  // Get properties created in period
  const propertiesInPeriod = await db
    .select()
    .from(properties)
    .where(
      and(
        inArray(properties.agentId, memberIds),
        gte(properties.createdAt, startDate),
        lte(properties.createdAt, endDate)
      )
    );

  // Get sales in period
  const salesInPeriod = await db
    .select({ count: sql<number>`count(*)` })
    .from(properties)
    .where(
      and(
        inArray(properties.agentId, memberIds),
        eq(properties.status, "vendido"),
        gte(properties.updatedAt, startDate),
        lte(properties.updatedAt, endDate)
      )
    );

  // Get rentals in period
  const rentalsInPeriod = await db
    .select({ count: sql<number>`count(*)` })
    .from(properties)
    .where(
      and(
        inArray(properties.agentId, memberIds),
        eq(properties.status, "alquilado"),
        gte(properties.updatedAt, startDate),
        lte(properties.updatedAt, endDate)
      )
    );

  // Get contacts in period
  const contactsInPeriod = await db
    .select({ count: sql<number>`count(*)` })
    .from(whatsappClicks)
    .where(
      and(
        inArray(whatsappClicks.agentId, memberIds),
        gte(whatsappClicks.createdAt, startDate),
        lte(whatsappClicks.createdAt, endDate)
      )
    );

  // Get member stats
  const memberStats = await Promise.all(
    teamMembers.map(async (member) => {
      const memberProperties = propertiesInPeriod.filter(p => p.agentId === member.id);
      
      const memberContacts = await db
        .select({ count: sql<number>`count(*)` })
        .from(whatsappClicks)
        .where(
          and(
            eq(whatsappClicks.agentId, member.id),
            gte(whatsappClicks.createdAt, startDate),
            lte(whatsappClicks.createdAt, endDate)
          )
        );

      return {
        id: member.id,
        name: member.name,
        email: member.email,
        properties: memberProperties.length,
        contacts: memberContacts[0]?.count || 0,
      };
    })
  );

  return {
    teamLeader: teamLeader[0] || null,
    members: memberStats,
    summary: {
      totalProperties: propertiesInPeriod.length,
      totalViews: propertiesInPeriod.reduce((sum, p) => sum + (p.views || 0), 0),
      totalFavorites: 0, // Would need to calculate
      totalContacts: contactsInPeriod[0]?.count || 0,
      sales: salesInPeriod[0]?.count || 0,
      rentals: rentalsInPeriod[0]?.count || 0,
    },
    period: { startDate, endDate },
  };
}


// ============================================
// INVITATIONS HELPERS
// ============================================

export async function createInvitation(createdBy: number, maxUses?: number, expiresAt?: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Generate unique code
  const code = Math.random().toString(36).substring(2, 10).toUpperCase();

  await db.insert(invitations).values({
    code,
    createdBy,
    maxUses: maxUses || null,
    expiresAt: expiresAt || null,
  });

  const result = await db
    .select()
    .from(invitations)
    .where(eq(invitations.code, code))
    .limit(1);

  return result[0];
}

export async function getInvitationByCode(code: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(invitations)
    .where(eq(invitations.code, code))
    .limit(1);

  return result[0] || null;
}

export async function getInvitationsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(invitations)
    .where(eq(invitations.createdBy, userId))
    .orderBy(desc(invitations.createdAt));
}

export async function incrementInvitationUsage(invitationId: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(invitations)
    .set({ usedCount: sql`${invitations.usedCount} + 1` })
    .where(eq(invitations.id, invitationId));
}

export async function deactivateInvitation(invitationId: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(invitations)
    .set({ isActive: false })
    .where(eq(invitations.id, invitationId));
}

// ============================================
// LEADS HELPERS
// ============================================

export async function createLead(data: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  invitationId?: number;
  invitedBy?: number;
}) {
  console.log("[createLead] Starting lead creation for:", data.email);
  
  const db = await getDb();
  if (!db) {
    console.error("[createLead] ERROR: Database not available");
    throw new Error("Database not available - cannot create lead");
  }
  console.log("[createLead] Database connection obtained");

  try {
    console.log("[createLead] Inserting lead into database...");
    await db.insert(leads).values({
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      email: data.email,
      invitationId: data.invitationId || null,
      invitedBy: data.invitedBy || null,
    });
    console.log("[createLead] Insert completed");

    // Get the created lead
    console.log("[createLead] Fetching created lead...");
    const result = await db
      .select()
      .from(leads)
      .where(eq(leads.email, data.email))
      .orderBy(desc(leads.createdAt))
      .limit(1);

    if (result[0]) {
      console.log("[createLead] SUCCESS - Lead created with ID:", result[0].id);
    } else {
      console.warn("[createLead] WARNING: Insert ran but lead not found");
    }

    return result[0];
  } catch (error) {
    console.error("[createLead] ERROR:", error);
    throw error;
  }
}

export async function getLeadByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(leads)
    .where(eq(leads.email, email))
    .limit(1);

  return result[0] || null;
}

export async function getAllLeads() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(leads)
    .orderBy(desc(leads.createdAt));
}

export async function getLeadsByInviter(invitedBy: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(leads)
    .where(eq(leads.invitedBy, invitedBy))
    .orderBy(desc(leads.createdAt));
}

export async function updateLeadStatus(leadId: number, status: "new" | "contacted" | "interested" | "not_interested" | "converted", notes?: string) {
  const db = await getDb();
  if (!db) return;

  const updateData: { status: typeof status; notes?: string } = { status };
  if (notes !== undefined) {
    updateData.notes = notes;
  }

  await db
    .update(leads)
    .set(updateData)
    .where(eq(leads.id, leadId));
}

export async function getLeadById(leadId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);

  return result[0] || null;
}
