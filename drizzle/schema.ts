import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  json,
} from "drizzle-orm/mysql-core";

/**
 * Users table - Core user table backing auth flow
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "agent", "team_leader", "admin"]).default("user").notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  whatsappPhone: varchar("whatsappPhone", { length: 20 }),
  teamLeaderId: int("teamLeaderId"), // ID del Team Leader asignado (para agentes)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Cities table - Available cities for properties
 */
export const cities = mysqlTable("cities", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  state: varchar("state", { length: 100 }),
  country: varchar("country", { length: 100 }).default("Uruguay").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type City = typeof cities.$inferSelect;
export type InsertCity = typeof cities.$inferInsert;

/**
 * Neighborhoods table - Barrios within cities
 */
export const neighborhoods = mysqlTable("neighborhoods", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  cityId: int("cityId").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Neighborhood = typeof neighborhoods.$inferSelect;
export type InsertNeighborhood = typeof neighborhoods.$inferInsert;

/**
 * Properties table - Real estate listings
 */
export const properties = mysqlTable("properties", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  propertyType: mysqlEnum("propertyType", [
    "casa",
    "apartamento",
    "terreno",
    "chacra",
    "comercial",
    "oficina",
    "ph",
    "edificio",
    "garage",
    "deposito",
  ]).notNull(),
  status: mysqlEnum("status", ["venta", "alquiler", "alquiler_temporal", "proyecto", "vendido", "alquilado"])
    .default("venta")
    .notNull(),
  price: int("price").notNull(),
  currency: varchar("currency", { length: 10 }).default("USD").notNull(),
  address: varchar("address", { length: 500 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  neighborhood: varchar("neighborhood", { length: 100 }),
  state: varchar("state", { length: 100 }),
  country: varchar("country", { length: 100 }).default("Uruguay").notNull(),
  zipCode: varchar("zipCode", { length: 20 }),
  latitude: varchar("latitude", { length: 50 }),
  longitude: varchar("longitude", { length: 50 }),
  bedrooms: int("bedrooms").default(0),
  bathrooms: int("bathrooms").default(0),
  area: int("area"),
  yearBuilt: int("yearBuilt"),
  parking: int("parking").default(0),
  floor: int("floor"), // Piso/nivel para apartamentos
  features: text("features"),
  images: json("images").$type<string[]>(),
  videoUrl: varchar("videoUrl", { length: 500 }),
  agentId: int("agentId").notNull(),
  featured: boolean("featured").default(false),
  views: int("views").default(0),
  whatsappNumber: varchar("whatsappNumber", { length: 20 }),
  // Campos específicos para propiedades rurales (chacras, terrenos)
  hectares: decimal("hectares", { precision: 10, scale: 2 }),
  soilType: mysqlEnum("soilType", ["agricola", "ganadero", "mixto", "forestal", "humedal", "rocoso", "arenoso", "otro"]),
  hasWater: boolean("hasWater").default(false),
  hasElectricity: boolean("hasElectricity").default(false),
  hasGas: boolean("hasGas").default(false),
  hasInternet: boolean("hasInternet").default(false),
  hasSewage: boolean("hasSewage").default(false),
  distanceToCity: int("distanceToCity"), // en km
  roadAccess: mysqlEnum("roadAccess", ["asfalto", "balasto", "tierra", "sin_acceso"]),
  // Campos específicos para Edificios
  totalUnits: int("totalUnits"), // Número total de unidades/apartamentos
  totalFloors: int("totalFloors"), // Número total de pisos
  occupancyRate: int("occupancyRate"), // Porcentaje de ocupación
  monthlyIncome: int("monthlyIncome"), // Ingreso mensual por alquileres
  // Campos específicos para Garajes
  vehicleCapacity: int("vehicleCapacity"), // Capacidad de vehículos
  garageType: mysqlEnum("garageType", ["cubierto", "descubierto", "subterraneo", "mixto"]),
  hasSecurityGate: boolean("hasSecurityGate").default(false),
  has24hSecurity: boolean("has24hSecurity").default(false),
  // Campos específicos para Depósitos
  ceilingHeight: decimal("ceilingHeight", { precision: 5, scale: 2 }), // Altura en metros
  hasTruckAccess: boolean("hasTruckAccess").default(false),
  hasLoadingDock: boolean("hasLoadingDock").default(false),
  floorType: mysqlEnum("floorType", ["hormigon", "asfalto", "tierra", "ceramico", "otro"]),
  // Campos específicos para PH (Propiedad Horizontal)
  unitsInComplex: int("unitsInComplex"), // Unidades en el complejo
  monthlyExpenses: int("monthlyExpenses"), // Expensas mensuales
  hasCommonAreas: boolean("hasCommonAreas").default(false),
  hasPool: boolean("hasPool").default(false),
  hasBBQ: boolean("hasBBQ").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  deletedAt: timestamp("deletedAt"),
});

export type Property = typeof properties.$inferSelect;
export type InsertProperty = typeof properties.$inferInsert;

/**
 * Favorites table - User saved properties
 */
export const favorites = mysqlTable("favorites", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  userId: int("userId").notNull(),
  propertyId: int("propertyId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = typeof favorites.$inferInsert;

/**
 * Notifications table - User notifications
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  userId: int("userId").notNull(),
  propertyId: int("propertyId"),
  type: varchar("type", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Notification Preferences table - User notification settings
 */
export const notificationPreferences = mysqlTable("notification_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  priceChangeType: mysqlEnum("priceChangeType", ["decrease", "increase", "both"])
    .default("both")
    .notNull(),
  minChangePercentage: decimal("minChangePercentage", { precision: 5, scale: 2 })
    .default("5.00")
    .notNull(),
  frequency: mysqlEnum("frequency", ["immediate", "daily"])
    .default("immediate")
    .notNull(),
  emailNotifications: boolean("emailNotifications").default(false),
  whatsappNotifications: boolean("whatsappNotifications").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreference = typeof notificationPreferences.$inferInsert;

/**
 * Price History table - Track property price changes
 */
export const priceHistory = mysqlTable("price_history", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  propertyId: int("propertyId").notNull(),
  oldPrice: int("oldPrice"),
  newPrice: int("newPrice").notNull(),
  changePercentage: decimal("changePercentage", { precision: 5, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PriceHistory = typeof priceHistory.$inferSelect;
export type InsertPriceHistory = typeof priceHistory.$inferInsert;

/**
 * WhatsApp Clicks table - Track WhatsApp button clicks
 */
export const whatsappClicks = mysqlTable("whatsapp_clicks", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  propertyId: int("propertyId").notNull(),
  agentId: int("agentId").notNull(),
  userAgent: text("userAgent"),
  referer: text("referer"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  clickSource: varchar("clickSource", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WhatsappClick = typeof whatsappClicks.$inferSelect;
export type InsertWhatsappClick = typeof whatsappClicks.$inferInsert;

/**
 * Search History table - Track user searches
 */
export const searchHistory = mysqlTable("search_history", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  userId: int("userId"),
  searchQuery: text("searchQuery"),
  filters: json("filters"),
  resultsCount: int("resultsCount"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SearchHistory = typeof searchHistory.$inferSelect;
export type InsertSearchHistory = typeof searchHistory.$inferInsert;

/**
 * Property Views table - Track property views
 */
export const propertyViews = mysqlTable("property_views", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  userId: int("userId"),
  propertyId: int("propertyId").notNull(),
  viewCount: int("viewCount").default(1),
  lastViewedAt: timestamp("lastViewedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PropertyView = typeof propertyViews.$inferSelect;
export type InsertPropertyView = typeof propertyViews.$inferInsert;

/**
 * Contact Messages table - Store contact form submissions
 */
export const contactMessages = mysqlTable("contact_messages", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  propertyId: int("propertyId"),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = typeof contactMessages.$inferInsert;

/**
 * Payments table - Stripe payments for reservations
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  userId: int("userId").notNull(),
  propertyId: int("propertyId").notNull(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  amount: int("amount").notNull(),
  currency: varchar("currency", { length: 10 }).default("USD").notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"])
    .default("pending")
    .notNull(),
  paymentType: mysqlEnum("paymentType", ["reserva", "sena", "comision"])
    .default("reserva")
    .notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;


/**
 * Favorite Folders table - User-created folders to organize favorites
 */
export const favoriteFolders = mysqlTable("favorite_folders", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  color: varchar("color", { length: 20 }).default("#3b82f6"),
  icon: varchar("icon", { length: 50 }).default("folder"),
  sortOrder: int("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FavoriteFolder = typeof favoriteFolders.$inferSelect;
export type InsertFavoriteFolder = typeof favoriteFolders.$inferInsert;

/**
 * Favorite Folder Items table - Links favorites to folders
 */
export const favoriteFolderItems = mysqlTable("favorite_folder_items", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  folderId: int("folderId").notNull(),
  favoriteId: int("favoriteId").notNull(),
  sortOrder: int("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FavoriteFolderItem = typeof favoriteFolderItems.$inferSelect;
export type InsertFavoriteFolderItem = typeof favoriteFolderItems.$inferInsert;


/**
 * Push Subscriptions table - Stores browser push notification subscriptions
 */
export const pushSubscriptions = mysqlTable("push_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  userId: int("userId").notNull(),
  endpoint: text("endpoint").notNull(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  userAgent: text("userAgent"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PushSubscription = typeof pushSubscriptions.$inferSelect;
export type InsertPushSubscription = typeof pushSubscriptions.$inferInsert;


/**
 * Saved Searches table - User saved search filters
 */
export const savedSearches = mysqlTable("saved_searches", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  filters: json("filters").$type<{
    propertyType?: string;
    status?: string;
    city?: string;
    neighborhood?: string;
    minPrice?: number;
    maxPrice?: number;
    bedrooms?: number;
    bathrooms?: number;
    minArea?: number;
    maxArea?: number;
  }>().notNull(),
  notifyOnNewMatch: boolean("notifyOnNewMatch").default(false),
  lastUsedAt: timestamp("lastUsedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SavedSearch = typeof savedSearches.$inferSelect;
export type InsertSavedSearch = typeof savedSearches.$inferInsert;


/**
 * Team Goals table - Monthly objectives for teams
 */
export const teamGoals = mysqlTable("team_goals", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  teamLeaderId: int("teamLeaderId").notNull(), // ID del Team Leader
  month: int("month").notNull(), // 1-12
  year: int("year").notNull(),
  goalType: mysqlEnum("goalType", ["sales", "rentals", "contacts", "properties"]).notNull(),
  targetValue: int("targetValue").notNull(), // Objetivo a alcanzar
  currentValue: int("currentValue").default(0).notNull(), // Valor actual
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TeamGoal = typeof teamGoals.$inferSelect;
export type InsertTeamGoal = typeof teamGoals.$inferInsert;

/**
 * Team Messages table - Internal chat between Team Leaders and agents
 */
export const teamMessages = mysqlTable("team_messages", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  senderId: int("senderId").notNull(), // ID del usuario que envía
  receiverId: int("receiverId").notNull(), // ID del usuario que recibe
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TeamMessage = typeof teamMessages.$inferSelect;
export type InsertTeamMessage = typeof teamMessages.$inferInsert;

/**
 * Price Alert Notifications table - Track sent price change notifications
 */
export const priceAlertNotifications = mysqlTable("price_alert_notifications", {
  id: int("id").autoincrement().primaryKey(),
  uniqueId: varchar("uniqueId", { length: 64 }).notNull().unique(),
  userId: int("userId").notNull(),
  propertyId: int("propertyId").notNull(),
  priceHistoryId: int("priceHistoryId").notNull(), // Reference to price_history
  notificationType: mysqlEnum("notificationType", ["whatsapp", "email", "push"]).notNull(),
  oldPrice: int("oldPrice").notNull(),
  newPrice: int("newPrice").notNull(),
  changePercentage: decimal("changePercentage", { precision: 5, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed", "clicked"]).default("pending").notNull(),
  sentAt: timestamp("sentAt"),
  clickedAt: timestamp("clickedAt"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PriceAlertNotification = typeof priceAlertNotifications.$inferSelect;
export type InsertPriceAlertNotification = typeof priceAlertNotifications.$inferInsert;


/**
 * Invitations table - Invitation codes for registration
 */
export const invitations = mysqlTable("invitations", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 32 }).notNull().unique(),
  createdBy: int("createdBy").notNull(), // Admin/Agent who created the invitation
  usedCount: int("usedCount").default(0).notNull(),
  maxUses: int("maxUses"), // null = unlimited
  expiresAt: timestamp("expiresAt"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Invitation = typeof invitations.$inferSelect;
export type InsertInvitation = typeof invitations.$inferInsert;

/**
 * Leads table - Registered leads from invitation forms
 */
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 30 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  invitationId: int("invitationId"), // Reference to the invitation used
  invitedBy: int("invitedBy"), // Admin/Agent who invited this lead
  status: mysqlEnum("status", ["new", "contacted", "interested", "not_interested", "converted"]).default("new").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;
