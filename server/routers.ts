import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { hasPermission, isRoleAtLeast, PERMISSIONS, type UserRole } from "../shared/roles";
import { notifyOwner } from "./_core/notification";
import Stripe from "stripe";
import { searchPropertiesWithAI, parseNaturalLanguageQuery } from "./ai/propertySearch";
import * as pushService from "./push/pushService";
import * as whatsappService from "./whatsapp/notificationService";
import * as teamNotifications from "./team/teamNotifications";
import * as priceAlertService from "./priceAlerts/priceAlertService";
import { storagePut } from "./storage";

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-12-15.clover",
});

// Admin procedure - requires admin role
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de administrador requerido" });
  }
  return next({ ctx });
});

// Agent procedure - requires agent or admin role
const agentProcedure = protectedProcedure.use(({ ctx, next }) => {
  const role = ctx.user.role as UserRole;
  if (!isRoleAtLeast(role, "agent")) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de agente requerido" });
  }
  return next({ ctx });
});

// Permission-based procedure factory
const withPermission = (permission: typeof PERMISSIONS[keyof typeof PERMISSIONS]) => {
  return protectedProcedure.use(({ ctx, next }) => {
    const role = ctx.user.role as UserRole;
    if (!hasPermission(role, permission)) {
      throw new TRPCError({ code: "FORBIDDEN", message: `Permiso requerido: ${permission}` });
    }
    return next({ ctx });
  });
};

export const appRouter = router({
  system: systemRouter,

  // ============================================
  // AUTH ROUTER
  // ============================================
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============================================
  // USER PROFILE ROUTER
  // ============================================
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getUserProfile(ctx.user.id);
      if (!profile) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Perfil no encontrado" });
      }
      return profile;
    }),

    update: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(100).optional(),
          email: z.string().email().max(320).optional().nullable(),
          whatsappPhone: z.string().max(20).optional().nullable(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),
  }),

  // ============================================
  // PROPERTIES ROUTER
  // ============================================
  properties: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllProperties();
    }),

    getFeatured: publicProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await db.getFeaturedProperties(input?.limit || 6);
      }),

    // Get property count by type
    getCountByType: publicProcedure.query(async () => {
      return await db.getPropertyCountByType();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getPropertyById(input.id);
      }),

    // Get multiple properties by IDs for comparison
    getByIds: publicProcedure
      .input(z.object({ ids: z.array(z.number()).max(4) }))
      .query(async ({ input }) => {
        return await db.getPropertiesByIds(input.ids);
      }),

    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await db.searchProperties(input.query);
      }),

    filter: publicProcedure
      .input(
        z.object({
          minPrice: z.number().optional(),
          maxPrice: z.number().optional(),
          minArea: z.number().optional(),
          maxArea: z.number().optional(),
          bedrooms: z.number().optional(),
          bathrooms: z.number().optional(),
          city: z.string().optional(),
          neighborhood: z.string().optional(),
          propertyType: z.string().optional(),
          status: z.string().optional(),
          query: z.string().optional(),
          // Floor filter for apartments
          floor: z.number().optional(),
          // Feature filters
          hasPiscina: z.boolean().optional(),
          hasJardin: z.boolean().optional(),
          hasParrillero: z.boolean().optional(),
          hasGarage: z.boolean().optional(),
          // Rural filters
          soilType: z.string().optional(),
          minHectares: z.number().optional(),
          maxHectares: z.number().optional(),
          hasWater: z.boolean().optional(),
          hasElectricity: z.boolean().optional(),
          hasGas: z.boolean().optional(),
          hasInternet: z.boolean().optional(),
          hasSewer: z.boolean().optional(),
          // GPS location filter
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          radius: z.number().optional(), // in km
          // Sorting options
          sortBy: z.enum(["price", "date", "area", "distance"]).optional(),
          sortOrder: z.enum(["asc", "desc"]).optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.filterProperties(input);
      }),

    getCities: publicProcedure.query(async () => {
      return await db.getDistinctCities();
    }),

    getNeighborhoods: publicProcedure
      .input(z.object({ city: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return await db.getDistinctNeighborhoods(input?.city);
      }),

    // Search autocomplete suggestions
    getSearchSuggestions: publicProcedure
      .input(z.object({ query: z.string().min(1).max(100) }))
      .query(async ({ input }) => {
        return await db.getSearchSuggestions(input.query);
      }),

    // Get count of properties matching filters
    getCount: publicProcedure
      .input(
        z.object({
          propertyType: z.string().optional(),
          status: z.string().optional(),
          city: z.string().optional(),
          neighborhood: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getPropertiesCount(input);
      }),

    // AI-powered natural language search
    aiSearch: publicProcedure
      .input(z.object({ query: z.string().min(3).max(500) }))
      .query(async ({ input }) => {
        return await searchPropertiesWithAI(input.query);
      }),

    // Parse query without searching (for preview)
    parseQuery: publicProcedure
      .input(z.object({ query: z.string().min(3).max(500) }))
      .query(async ({ input }) => {
        return await parseNaturalLanguageQuery(input.query);
      }),

    recordView: publicProcedure
      .input(z.object({ propertyId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.recordPropertyView(input.propertyId, ctx.user?.id);
        return { success: true };
      }),

    getRecentlyViewed: protectedProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ ctx, input }) => {
        return await db.getUserRecentlyViewed(ctx.user.id, input?.limit || 10);
      }),

    // Agent procedures - agents and admins can manage properties
    create: agentProcedure
      .input(
        z.object({
          title: z.string(),
          description: z.string(),
          propertyType: z.enum([
            "casa",
            "apartamento",
            "terreno",
            "chacra",
            "comercial",
            "oficina",
          ]),
          status: z.enum(["venta", "alquiler", "alquiler_temporal", "proyecto", "vendido", "alquilado"]).optional(),
          price: z.number(),
          currency: z.string().optional(),
          address: z.string(),
          city: z.string(),
          state: z.string().optional(),
          country: z.string().optional(),
          zipCode: z.string().optional(),
          latitude: z.string().optional(),
          longitude: z.string().optional(),
          bedrooms: z.number().optional(),
          bathrooms: z.number().optional(),
          area: z.number().optional(),
          yearBuilt: z.number().optional(),
          parking: z.number().optional(),
          features: z.string().optional(),
          images: z.array(z.string()).optional(),
          videoUrl: z.string().optional(),
          whatsappNumber: z.string().optional(),
          featured: z.boolean().optional(),
          // Campos rurales
          hectares: z.number().optional(),
          soilType: z.enum(["agricola", "ganadero", "mixto", "forestal", "humedal", "rocoso", "arenoso", "otro"]).optional(),
          hasWater: z.boolean().optional(),
          hasElectricity: z.boolean().optional(),
          hasGas: z.boolean().optional(),
          hasInternet: z.boolean().optional(),
          hasSewage: z.boolean().optional(),
          distanceToCity: z.number().optional(),
          roadAccess: z.enum(["asfalto", "balasto", "tierra", "sin_acceso"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Convertir hectares a string para la base de datos (decimal)
        const dbData = {
          ...input,
          agentId: ctx.user.id,
          hectares: input.hectares?.toString(),
        };
        const propertyId = await db.createProperty(dbData as any);
        
        // Enviar notificaciones push a usuarios con búsquedas guardadas que coincidan
        try {
          const savedSearchesWithNotifications = await db.getSavedSearchesWithNotifications();
          
          for (const search of savedSearchesWithNotifications) {
            const filters = search.filters as any;
            let matches = true;
            
            // Verificar si la propiedad coincide con los filtros de la búsqueda guardada
            if (filters.propertyType && filters.propertyType !== input.propertyType) matches = false;
            if (filters.status && filters.status !== input.status) matches = false;
            if (filters.city && filters.city.toLowerCase() !== input.city.toLowerCase()) matches = false;
            if (filters.minPrice && input.price < filters.minPrice) matches = false;
            if (filters.maxPrice && input.price > filters.maxPrice) matches = false;
            if (filters.bedrooms && input.bedrooms && input.bedrooms < filters.bedrooms) matches = false;
            if (filters.bathrooms && input.bathrooms && input.bathrooms < filters.bathrooms) matches = false;
            if (filters.minArea && input.area && input.area < filters.minArea) matches = false;
            if (filters.maxArea && input.area && input.area > filters.maxArea) matches = false;
            
            if (matches && propertyId) {
              // Obtener el ID de la propiedad recién creada
              let newPropertyId: number;
              if (typeof propertyId === 'object' && propertyId !== null && 'insertId' in propertyId) {
                newPropertyId = Number((propertyId as { insertId: bigint | number }).insertId);
              } else if (typeof propertyId === 'string') {
                newPropertyId = parseInt(propertyId);
              } else {
                newPropertyId = Number(propertyId);;
              }
              
              await pushService.sendNewPropertyPushNotification(
                search.userId,
                newPropertyId,
                input.title,
                input.city,
                input.price,
                search.name
              );
            }
          }
        } catch (notifyError) {
          console.error('[Properties] Error sending new property notifications:', notifyError);
          // No fallar la creación si las notificaciones fallan
        }

        // Notificar al Team Leader si el agente tiene uno asignado
        try {
          const teamLeaderId = await teamNotifications.getAgentTeamLeaderId(ctx.user.id);
          if (teamLeaderId) {
            let newPropertyId: number;
            if (typeof propertyId === 'object' && propertyId !== null && 'insertId' in propertyId) {
              newPropertyId = Number((propertyId as { insertId: bigint | number }).insertId);
            } else if (typeof propertyId === 'string') {
              newPropertyId = parseInt(propertyId);
            } else {
              newPropertyId = Number(propertyId);
            }
            await teamNotifications.notifyTeamLeaderNewProperty(
              teamLeaderId,
              ctx.user.id,
              ctx.user.name || ctx.user.email || 'Agente',
              newPropertyId,
              input.title
            );
          }
        } catch (teamNotifyError) {
          console.error('[Properties] Error sending team leader notification:', teamNotifyError);
        }
        
        return { success: true };
      }),

    update: agentProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          propertyType: z
            .enum(["casa", "apartamento", "terreno", "chacra", "comercial", "oficina"])
            .optional(),
          status: z
            .enum(["venta", "alquiler", "alquiler_temporal", "proyecto", "vendido", "alquilado"])
            .optional(),
          price: z.number().optional(),
          currency: z.string().optional(),
          address: z.string().optional(),
          city: z.string().optional(),
          state: z.string().optional(),
          country: z.string().optional(),
          zipCode: z.string().optional(),
          latitude: z.string().optional(),
          longitude: z.string().optional(),
          bedrooms: z.number().optional(),
          bathrooms: z.number().optional(),
          area: z.number().optional(),
          yearBuilt: z.number().optional(),
          parking: z.number().optional(),
          features: z.string().optional(),
          images: z.array(z.string()).optional(),
          videoUrl: z.string().optional(),
          whatsappNumber: z.string().optional(),
          featured: z.boolean().optional(),
          // Campos rurales
          hectares: z.number().optional(),
          soilType: z.enum(["agricola", "ganadero", "mixto", "forestal", "humedal", "rocoso", "arenoso", "otro"]).optional(),
          hasWater: z.boolean().optional(),
          hasElectricity: z.boolean().optional(),
          hasGas: z.boolean().optional(),
          hasInternet: z.boolean().optional(),
          hasSewage: z.boolean().optional(),
          distanceToCity: z.number().optional(),
          roadAccess: z.enum(["asfalto", "balasto", "tierra", "sin_acceso"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        // Convertir hectares a string para la base de datos (decimal)
        const dbData = {
          ...data,
          hectares: data.hectares?.toString(),
        };
        await db.updateProperty(id, dbData as any);
        return { success: true };
      }),

    delete: agentProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProperty(input.id);
        return { success: true };
      }),

    // Upload image to S3
    uploadImage: agentProcedure
      .input(
        z.object({
          fileName: z.string(),
          fileData: z.string(), // Base64 encoded
          contentType: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const { fileName, fileData, contentType } = input;
        
        // Generate unique file key with timestamp and random suffix
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(2, 8);
        const extension = fileName.split(".").pop() || "jpg";
        const sanitizedName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_").substring(0, 50);
        const fileKey = `properties/images/${timestamp}-${randomSuffix}-${sanitizedName}`;
        
        // Convert base64 to buffer
        const buffer = Buffer.from(fileData, "base64");
        
        // Upload to S3
        const { url } = await storagePut(fileKey, buffer, contentType);
        
        return { url, key: fileKey };
      }),

    // Trash/Recycle bin endpoints
    getDeleted: agentProcedure
      .input(z.object({
        dateFilter: z.enum(["all", "week", "month"]).optional().default("all"),
        propertyType: z.string().optional(),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getDeletedProperties(input);
      }),

    restore: agentProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.restoreProperty(input.id);
        return { success: true };
      }),

    permanentDelete: agentProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.permanentlyDeleteProperty(input.id);
        return { success: true };
      }),

    // Cleanup old deleted properties (admin only)
    cleanupOldDeleted: adminProcedure
      .input(z.object({ retentionDays: z.number().min(1).max(365).default(30) }))
      .mutation(async ({ input }) => {
        const result = await db.cleanupOldDeletedProperties(input.retentionDays);
        return {
          success: true,
          deletedCount: result.deletedCount,
          deletedIds: result.deletedIds,
          message: result.deletedCount > 0
            ? `Se eliminaron permanentemente ${result.deletedCount} propiedades`
            : "No hay propiedades para eliminar",
        };
      }),

    // Get count of properties older than retention period
    getOldDeletedCount: adminProcedure
      .input(z.object({ retentionDays: z.number().min(1).max(365).default(30) }))
      .query(async ({ input }) => {
        const allDeleted = await db.getDeletedProperties({});
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - input.retentionDays);
        
        const oldProperties = allDeleted.filter(p => {
          if (!p.deletedAt) return false;
          return new Date(p.deletedAt) < cutoffDate;
        });
        
        return {
          count: oldProperties.length,
          properties: oldProperties.map(p => ({
            id: p.id,
            title: p.title,
            deletedAt: p.deletedAt,
          })),
        };
      }),

    // Get similar properties
    getSimilar: publicProcedure
      .input(z.object({
        propertyId: z.number(),
        limit: z.number().min(1).max(12).default(4),
      }))
      .query(async ({ input }) => {
        return await db.getSimilarProperties(input.propertyId, input.limit);
      }),
  }),

  // ============================================
  // CITIES ROUTER
  // ============================================
  cities: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllCities();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCityById(input.id);
      }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1).max(100),
          state: z.string().max(100).optional(),
          country: z.string().max(100).optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createCity(input);
        return { success: true };
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).max(100).optional(),
          state: z.string().max(100).optional(),
          country: z.string().max(100).optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCity(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCity(input.id);
        return { success: true };
      }),
  }),

  // ============================================
  // NEIGHBORHOODS ROUTER
  // ============================================
  neighborhoods: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllNeighborhoods();
    }),

    getByCity: publicProcedure
      .input(z.object({ cityId: z.number() }))
      .query(async ({ input }) => {
        return await db.getNeighborhoodsByCity(input.cityId);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getNeighborhoodById(input.id);
      }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1).max(100),
          cityId: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createNeighborhood(input);
        return { success: true };
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).max(100).optional(),
          cityId: z.number().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateNeighborhood(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteNeighborhood(input.id);
        return { success: true };
      }),
  }),

  // ============================================
  // FAVORITES ROUTER
  // ============================================
  favorites: router({
    add: protectedProcedure
      .input(z.object({ propertyId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.addFavorite(ctx.user.id, input.propertyId);
        return { success: true };
      }),

    remove: protectedProcedure
      .input(z.object({ propertyId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.removeFavorite(ctx.user.id, input.propertyId);
        return { success: true };
      }),

    getAll: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserFavorites(ctx.user.id);
    }),

    getProperties: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserFavoriteProperties(ctx.user.id);
    }),

    isFavorite: protectedProcedure
      .input(z.object({ propertyId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.isFavorite(ctx.user.id, input.propertyId);
      }),

    // Get favorites organized by folders
    getByFolders: protectedProcedure.query(async ({ ctx }) => {
      return await db.getFavoritesByFolder(ctx.user.id);
    }),

    // Get favorite ID by property ID
    getFavoriteId: protectedProcedure
      .input(z.object({ propertyId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getFavoriteIdByPropertyId(ctx.user.id, input.propertyId);
      }),

    // Get folders for a specific favorite
    getFoldersForFavorite: protectedProcedure
      .input(z.object({ favoriteId: z.number() }))
      .query(async ({ input }) => {
        return await db.getFavoriteFoldersByFavoriteId(input.favoriteId);
      }),

    // Sync local favorites from localStorage to server
    syncFromLocal: protectedProcedure
      .input(z.object({ propertyIds: z.array(z.number()) }))
      .mutation(async ({ ctx, input }) => {
        let synced = 0;
        for (const propertyId of input.propertyIds) {
          const exists = await db.isFavorite(ctx.user.id, propertyId);
          if (!exists) {
            await db.addFavorite(ctx.user.id, propertyId);
            synced++;
          }
        }
        return { synced, total: input.propertyIds.length };
      }),
  }),

  // ============================================
  // FAVORITE FOLDERS ROUTER
  // ============================================
  folders: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserFolders(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const folder = await db.getFolderById(input.id);
        if (!folder || folder.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Folder not found" });
        }
        return folder;
      }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(100),
          description: z.string().optional(),
          color: z.string().optional(),
          icon: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const folder = await db.createFavoriteFolder({
          userId: ctx.user.id,
          ...input,
        });
        return folder;
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).max(100).optional(),
          description: z.string().optional(),
          color: z.string().optional(),
          icon: z.string().optional(),
          sortOrder: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        const folder = await db.updateFolder(id, ctx.user.id, data);
        return folder;
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteFolder(input.id, ctx.user.id);
        return { success: true };
      }),

    addFavorite: protectedProcedure
      .input(
        z.object({
          folderId: z.number(),
          favoriteId: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.addFavoriteToFolder(input.folderId, input.favoriteId, ctx.user.id);
        return { success: true };
      }),

    removeFavorite: protectedProcedure
      .input(
        z.object({
          folderId: z.number(),
          favoriteId: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.removeFavoriteFromFolder(input.folderId, input.favoriteId, ctx.user.id);
        return { success: true };
      }),

    getFavorites: protectedProcedure
      .input(z.object({ folderId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getFolderFavorites(input.folderId, ctx.user.id);
      }),
  }),

  // ============================================
  // SAVED SEARCHES ROUTER
  // ============================================
  savedSearches: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserSavedSearches(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const search = await db.getSavedSearchById(input.id);
        if (!search || search.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Búsqueda no encontrada" });
        }
        return search;
      }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(100),
          filters: z.object({
            propertyType: z.string().optional(),
            status: z.string().optional(),
            city: z.string().optional(),
            neighborhood: z.string().optional(),
            minPrice: z.number().optional(),
            maxPrice: z.number().optional(),
            bedrooms: z.number().optional(),
            bathrooms: z.number().optional(),
            minArea: z.number().optional(),
            maxArea: z.number().optional(),
          }),
          notifyOnNewMatch: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const uniqueId = await db.createSavedSearch({
          userId: ctx.user.id,
          name: input.name,
          filters: input.filters,
          notifyOnNewMatch: input.notifyOnNewMatch || false,
        });
        return { success: true, uniqueId };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).max(100).optional(),
          filters: z.object({
            propertyType: z.string().optional(),
            status: z.string().optional(),
            city: z.string().optional(),
            neighborhood: z.string().optional(),
            minPrice: z.number().optional(),
            maxPrice: z.number().optional(),
            bedrooms: z.number().optional(),
            bathrooms: z.number().optional(),
            minArea: z.number().optional(),
            maxArea: z.number().optional(),
          }).optional(),
          notifyOnNewMatch: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateSavedSearch(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteSavedSearch(input.id, ctx.user.id);
        return { success: true };
      }),

    use: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.updateSavedSearchLastUsed(input.id, ctx.user.id);
        const search = await db.getSavedSearchById(input.id);
        return search;
      }),

    toggleNotification: protectedProcedure
      .input(z.object({ id: z.number(), enabled: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await db.toggleSavedSearchNotification(input.id, ctx.user.id, input.enabled);
        return { success: true };
      }),
  }),

  // ============================================
  // NOTIFICATIONS ROUTER
  // ============================================
  notifications: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserNotifications(ctx.user.id);
    }),

    getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUnreadNotificationCount(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.notificationId);
        return { success: true };
      }),

    markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
      await db.markAllNotificationsAsRead(ctx.user.id);
      return { success: true };
    }),

    delete: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteNotification(input.notificationId, ctx.user.id);
        return { success: true };
      }),

    getPreferences: protectedProcedure.query(async ({ ctx }) => {
      const prefs = await db.getNotificationPreferences(ctx.user.id);
      const user = await db.getUserByOpenId(ctx.user.openId);
      return {
        priceChangeType: prefs?.priceChangeType || "both",
        minChangePercentage: prefs?.minChangePercentage || "5.00",
        frequency: prefs?.frequency || "immediate",
        emailNotifications: prefs?.emailNotifications || false,
        whatsappNotifications: prefs?.whatsappNotifications || false,
        whatsappPhone: user?.whatsappPhone || null,
      };
    }),

    updatePreferences: protectedProcedure
      .input(
        z.object({
          priceChangeType: z.enum(["decrease", "increase", "both"]),
          minChangePercentage: z.string(),
          frequency: z.enum(["immediate", "daily"]),
          emailNotifications: z.boolean(),
          whatsappNotifications: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.upsertNotificationPreferences(ctx.user.id, input);
        return { success: true };
      }),

    updateWhatsAppPhone: protectedProcedure
      .input(
        z.object({
          phone: z.string().nullable(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await whatsappService.updateUserWhatsAppPhone(ctx.user.id, input.phone);
        return { success: true };
      }),

    getPendingWhatsAppNotifications: protectedProcedure.query(async ({ ctx }) => {
      return whatsappService.getPendingWhatsAppNotifications(ctx.user.id);
    }),

    clearPendingWhatsAppNotifications: protectedProcedure.mutation(async ({ ctx }) => {
      whatsappService.clearPendingWhatsAppNotifications(ctx.user.id);
      return { success: true };
    }),

    // Admin: detect price changes and notify users
    detectPriceChanges: adminProcedure.mutation(async () => {
      const changes = await db.detectPriceChanges();
      await db.notifyUsersOfPriceChanges(changes);
      return { success: true, changesDetected: changes.length, changes };
    }),

    // Process price decrease notifications and send WhatsApp alerts
    processPriceAlerts: adminProcedure.mutation(async () => {
      const result = await priceAlertService.processPriceDecreaseNotifications();
      return result;
    }),

    // Get pending price alert notifications for current user
    getPriceAlerts: protectedProcedure.query(async ({ ctx }) => {
      return await priceAlertService.getPendingNotificationsForUser(ctx.user.id);
    }),

    // Mark price alert notification as clicked
    markPriceAlertClicked: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input }) => {
        await priceAlertService.markNotificationAsClicked(input.notificationId);
        return { success: true };
      }),

    // Get notification statistics (admin only)
    getPriceAlertStats: adminProcedure.query(async () => {
      return await priceAlertService.getNotificationStats();
    }),
  }),

  // ============================================
  // WHATSAPP ROUTER
  // ============================================
  whatsapp: router({
    recordClick: publicProcedure
      .input(
        z.object({
          propertyId: z.number(),
          agentId: z.number(),
          userAgent: z.string().optional(),
          referer: z.string().optional(),
          ipAddress: z.string().optional(),
          clickSource: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.recordWhatsAppClick(input);
        
        // Notificar al Team Leader si el agente tiene uno asignado
        try {
          const teamLeaderId = await teamNotifications.getAgentTeamLeaderId(input.agentId);
          if (teamLeaderId) {
            // Obtener info del agente y la propiedad
            const agent = await db.getUserById(input.agentId);
            const property = await db.getPropertyById(input.propertyId);
            if (agent && property) {
              await teamNotifications.notifyTeamLeaderWhatsAppContact(
                teamLeaderId,
                input.agentId,
                agent.name || agent.email || 'Agente',
                input.propertyId,
                property.title
              );
            }
          }
        } catch (teamNotifyError) {
          console.error('[WhatsApp] Error sending team leader notification:', teamNotifyError);
        }
        
        return { success: true };
      }),

    getClicksByProperty: adminProcedure
      .input(z.object({ propertyId: z.number() }))
      .query(async ({ input }) => {
        return await db.getWhatsAppClicksByProperty(input.propertyId);
      }),

    getClicksByAgent: adminProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ input }) => {
        return await db.getWhatsAppClicksByAgent(input.agentId);
      }),

    getStats: adminProcedure.query(async () => {
      return await db.getWhatsAppClicksStats();
    }),
  }),

  // ============================================
  // CONTACT ROUTER
  // ============================================
  contact: router({
    submit: publicProcedure
      .input(
        z.object({
          propertyId: z.number().optional(),
          name: z.string(),
          email: z.string().email(),
          phone: z.string().optional(),
          message: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createContactMessage(input);

        // Notify owner
        await notifyOwner({
          title: `Nuevo mensaje de contacto de ${input.name}`,
          content: `Email: ${input.email}\nTeléfono: ${input.phone || "No proporcionado"}\n\nMensaje:\n${input.message}`,
        });

        return { success: true };
      }),

    getAll: adminProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await db.getContactMessages(input?.limit || 50);
      }),

    markAsRead: adminProcedure
      .input(z.object({ messageId: z.number() }))
      .mutation(async ({ input }) => {
        await db.markContactMessageAsRead(input.messageId);
        return { success: true };
      }),
  }),

  // ============================================
  // SEARCH HISTORY ROUTER
  // ============================================
  searchHistory: router({
    record: publicProcedure
      .input(
        z.object({
          searchQuery: z.string().optional(),
          filters: z.any().optional(),
          resultsCount: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.recordSearch({
          userId: ctx.user?.id,
          ...input,
        });
        return { success: true };
      }),

    getRecent: protectedProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ ctx, input }) => {
        return await db.getUserSearchHistory(ctx.user.id, input?.limit || 10);
      }),
  }),

  // ============================================
  // PRICE HISTORY ROUTER
  // ============================================
  priceHistory: router({
    getByProperty: publicProcedure
      .input(z.object({ propertyId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPropertyPriceHistory(input.propertyId);
      }),
  }),

  // ============================================
  // USERS ROUTER (Role Management)
  // ============================================
  users: router({
    // Get total user count (public - for marketing)
    count: publicProcedure.query(async () => {
      return await db.getUserCount();
    }),

    // Get all users with pagination and filters (admin only)
    list: adminProcedure
      .input(
        z.object({
          role: z.enum(["user", "agent", "team_leader", "admin"]).optional(),
          search: z.string().optional(),
          sortBy: z.enum(["name", "email", "createdAt", "lastSignedIn"]).optional(),
          sortOrder: z.enum(["asc", "desc"]).optional(),
          page: z.number().optional(),
          pageSize: z.number().optional(),
        }).optional()
      )
      .query(async ({ input }) => {
        return await db.getUsers(input || {});
      }),

    // Get all users (legacy - admin only)
    getAll: adminProcedure
      .input(
        z.object({
          role: z.enum(["user", "agent", "team_leader", "admin"]).optional(),
          search: z.string().optional(),
          limit: z.number().optional(),
          offset: z.number().optional(),
        }).optional()
      )
      .query(async ({ input }) => {
        return await db.getAllUsers(input);
      }),

    // Get user details (admin only)
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getUserDetails(input.id);
      }),

    // Get user statistics (admin only)
    getStats: adminProcedure.query(async () => {
      return await db.getUserStats();
    }),

    // Update user details (admin only)
    update: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          name: z.string().optional(),
          email: z.string().email().optional(),
          role: z.enum(["user", "agent", "team_leader", "admin"]).optional(),
          whatsappPhone: z.string().optional(),
          teamLeaderId: z.number().nullable().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { userId, teamLeaderId, ...data } = input;
        // Update user details
        const result = await db.updateUserDetails(userId, data);
        // If teamLeaderId is provided and role is agent, assign to team leader
        if (teamLeaderId !== undefined) {
          await db.assignAgentToTeamLeader(userId, teamLeaderId);
        }
        return result;
      }),

    // Create new user (admin only)
    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1).max(100),
          email: z.string().email().max(320),
          role: z.enum(["user", "agent", "team_leader", "admin"]),
          whatsappPhone: z.string().max(20).optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createUser(input);
      }),

    // Update user role (admin only)
    updateRole: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          role: z.enum(["user", "agent", "team_leader", "admin"]),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateUserRole(input.userId, input.role);
      }),

    // Delete user (admin only)
    delete: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        // Prevent self-deletion
        if (ctx.user.id === input.userId) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "No puedes eliminar tu propia cuenta",
          });
        }
        await db.deleteUser(input.userId);
        return { success: true };
      }),

    // Get users count by role (admin only)
    getCount: adminProcedure
      .input(z.object({ role: z.enum(["user", "agent", "team_leader", "admin"]).optional() }).optional())
      .query(async ({ input }) => {
        return await db.getUsersCount(input?.role);
      }),

    // Get all agents (for property assignment)
    getAgents: agentProcedure.query(async () => {
      return await db.getAgents();
    }),

    // Get role info
    getRoles: publicProcedure.query(() => {
      return [
        { value: "user", label: "Usuario", description: "Usuario público que puede ver propiedades y guardar favoritos" },
        { value: "agent", label: "Agente", description: "Agente inmobiliario que puede crear y gestionar propiedades" },
        { value: "team_leader", label: "Team Leader", description: "Líder de equipo que supervisa agentes y ve estadísticas de su equipo" },
        { value: "admin", label: "Administrador", description: "Administrador con acceso completo al sistema" },
      ];
    }),

    // Get all team leaders (for agent assignment)
    getTeamLeaders: adminProcedure.query(async () => {
      return await db.getTeamLeaders();
    }),

    // Assign agent to team leader (admin only)
    assignToTeamLeader: adminProcedure
      .input(
        z.object({
          agentId: z.number(),
          teamLeaderId: z.number().nullable(),
        })
      )
      .mutation(async ({ input }) => {
        await db.assignAgentToTeamLeader(input.agentId, input.teamLeaderId);
        return { success: true };
      }),
  }),

  // ============================================
  // TEAM ROUTER (Team Leader functions)
  // ============================================
  team: router({
    // Get team members (team leader or admin)
    getMembers: protectedProcedure.query(async ({ ctx }) => {
      const role = ctx.user.role as string;
      if (role !== "team_leader" && role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de Team Leader o Admin requerido" });
      }
      return await db.getTeamMembers(ctx.user.id);
    }),

    // Get team statistics (team leader or admin)
    getStats: protectedProcedure.query(async ({ ctx }) => {
      const role = ctx.user.role as string;
      if (role !== "team_leader" && role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de Team Leader o Admin requerido" });
      }
      return await db.getTeamStats(ctx.user.id);
    }),

    // Get team properties (team leader or admin)
    getProperties: protectedProcedure
      .input(
        z.object({
          status: z.string().optional(),
          page: z.number().optional(),
          pageSize: z.number().optional(),
        }).optional()
      )
      .query(async ({ ctx, input }) => {
        const role = ctx.user.role as string;
        if (role !== "team_leader" && role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de Team Leader o Admin requerido" });
        }
        return await db.getTeamProperties(ctx.user.id, input);
      }),

    // ============================================
    // TEAM GOALS
    // ============================================
    
    // Create a new goal
    createGoal: protectedProcedure
      .input(
        z.object({
          month: z.number().min(1).max(12),
          year: z.number().min(2020).max(2100),
          goalType: z.enum(["sales", "rentals", "contacts", "properties"]),
          targetValue: z.number().min(1),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const role = ctx.user.role as string;
        if (role !== "team_leader" && role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de Team Leader o Admin requerido" });
        }
        return await db.createTeamGoal({
          teamLeaderId: ctx.user.id,
          ...input,
        });
      }),

    // Get goals for a specific month/year
    getGoals: protectedProcedure
      .input(
        z.object({
          month: z.number().optional(),
          year: z.number().optional(),
        }).optional()
      )
      .query(async ({ ctx, input }) => {
        const role = ctx.user.role as string;
        if (role !== "team_leader" && role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de Team Leader o Admin requerido" });
        }
        return await db.getTeamGoals(ctx.user.id, input?.month, input?.year);
      }),

    // Update a goal
    updateGoal: protectedProcedure
      .input(
        z.object({
          goalId: z.number(),
          targetValue: z.number().optional(),
          currentValue: z.number().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const role = ctx.user.role as string;
        if (role !== "team_leader" && role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de Team Leader o Admin requerido" });
        }
        const { goalId, ...data } = input;
        await db.updateTeamGoal(goalId, data);
        return { success: true };
      }),

    // Delete a goal
    deleteGoal: protectedProcedure
      .input(z.object({ goalId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const role = ctx.user.role as string;
        if (role !== "team_leader" && role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de Team Leader o Admin requerido" });
        }
        await db.deleteTeamGoal(input.goalId);
        return { success: true };
      }),

    // Get goal progress (calculated from actual data)
    getGoalProgress: protectedProcedure
      .input(
        z.object({
          month: z.number().min(1).max(12),
          year: z.number().min(2020).max(2100),
        })
      )
      .query(async ({ ctx, input }) => {
        const role = ctx.user.role as string;
        if (role !== "team_leader" && role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de Team Leader o Admin requerido" });
        }
        return await db.calculateTeamGoalProgress(ctx.user.id, input.month, input.year);
      }),

    // ============================================
    // TEAM MESSAGES (Chat)
    // ============================================
    
    // Send a message
    sendMessage: protectedProcedure
      .input(
        z.object({
          receiverId: z.number(),
          message: z.string().min(1).max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.sendTeamMessage({
          senderId: ctx.user.id,
          receiverId: input.receiverId,
          message: input.message,
        });
      }),

    // Get conversation with a specific user
    getConversation: protectedProcedure
      .input(
        z.object({
          partnerId: z.number(),
          limit: z.number().optional(),
          offset: z.number().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        return await db.getConversation(
          ctx.user.id,
          input.partnerId,
          input.limit || 50,
          input.offset || 0
        );
      }),

    // Get list of conversations
    getConversationList: protectedProcedure.query(async ({ ctx }) => {
      return await db.getConversationList(ctx.user.id);
    }),

    // Mark messages as read
    markAsRead: protectedProcedure
      .input(z.object({ senderId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.markMessagesAsRead(input.senderId, ctx.user.id);
        return { success: true };
      }),

    // Get unread message count
    getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUnreadMessageCount(ctx.user.id);
    }),

    // ============================================
    // TEAM REPORTS
    // ============================================
    
    // Get report data for export
    getReportData: protectedProcedure
      .input(
        z.object({
          startDate: z.string(),
          endDate: z.string(),
        })
      )
      .query(async ({ ctx, input }) => {
        const role = ctx.user.role as string;
        if (role !== "team_leader" && role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Acceso de Team Leader o Admin requerido" });
        }
        return await db.getTeamReportData(
          ctx.user.id,
          new Date(input.startDate),
          new Date(input.endDate)
        );
      }),
  }),

  // ============================================
  // ADMIN ROUTER
  // ============================================
  admin: router({
    getStats: adminProcedure.query(async () => {
      return await db.getAdminStats();
    }),

    getPayments: adminProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await db.getAllPayments(input?.limit || 100);
      }),
  }),

  // ============================================
  // PAYMENTS ROUTER (Stripe integration)
  // ============================================
  payments: router({
    createCheckoutSession: protectedProcedure
      .input(
        z.object({
          propertyId: z.number(),
          amount: z.number(), // Amount in cents
          paymentType: z.enum(["reserva", "sena", "comision"]),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const property = await db.getPropertyById(input.propertyId);
        if (!property) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Propiedad no encontrada" });
        }

        // Create payment record first
        const paymentId = await db.createPayment({
          userId: ctx.user.id,
          propertyId: input.propertyId,
          amount: input.amount,
          currency: "USD",
          paymentType: input.paymentType,
          description: input.description || `${input.paymentType} - ${property.title}`,
          status: "pending",
        });

        // Get the payment record to use its uniqueId
        const paymentRecord = await db.getPaymentById(paymentId);
        if (!paymentRecord) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Error creating payment record" });
        }

        // Get payment type label
        const paymentTypeLabels: Record<string, string> = {
          reserva: "Reserva de Propiedad",
          sena: "Seña de Propiedad",
          comision: "Comisión Inmobiliaria",
        };

        // Create Stripe checkout session
        const origin = ctx.req.headers.origin || "http://localhost:3000";
        
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: {
                  name: paymentTypeLabels[input.paymentType] || "Pago Inmobiliario",
                  description: `${property.title} - ${property.address}`,
                },
                unit_amount: input.amount,
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${origin}/properties/${input.propertyId}?payment=cancelled`,
          customer_email: ctx.user.email || undefined,
          client_reference_id: paymentRecord.uniqueId,
          metadata: {
            user_id: ctx.user.id.toString(),
            property_id: input.propertyId.toString(),
            payment_type: input.paymentType,
            customer_email: ctx.user.email || "",
            customer_name: ctx.user.name || "",
          },
          allow_promotion_codes: true,
        });

        return { 
          success: true, 
          checkoutUrl: session.url,
          sessionId: session.id,
        };
      }),

    getSessionStatus: protectedProcedure
      .input(z.object({ sessionId: z.string() }))
      .query(async ({ input }) => {
        const session = await stripe.checkout.sessions.retrieve(input.sessionId);
        return {
          status: session.payment_status,
          customerEmail: session.customer_details?.email,
        };
      }),

    getUserPayments: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserPayments(ctx.user.id);
    }),

    getByStripeId: adminProcedure
      .input(z.object({ stripePaymentIntentId: z.string() }))
      .query(async ({ input }) => {
        return await db.getPaymentByStripeId(input.stripePaymentIntentId);
      }),
  }),

  // ============================================
  // PUSH NOTIFICATIONS ROUTER
  // ============================================
  push: router({
    // Get VAPID public key for client subscription
    getVapidPublicKey: publicProcedure.query(() => {
      return { publicKey: pushService.getVapidPublicKey() };
    }),

    // Subscribe to push notifications
    subscribe: protectedProcedure
      .input(
        z.object({
          endpoint: z.string(),
          keys: z.object({
            p256dh: z.string(),
            auth: z.string(),
          }),
          userAgent: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await pushService.savePushSubscription(
          ctx.user.id,
          {
            endpoint: input.endpoint,
            keys: input.keys,
          },
          input.userAgent
        );
        return { success: true };
      }),

    // Unsubscribe from push notifications
    unsubscribe: protectedProcedure
      .input(z.object({ endpoint: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await pushService.removePushSubscription(ctx.user.id, input.endpoint);
        return { success: true };
      }),

    // Check if user has active push subscription
    hasSubscription: protectedProcedure.query(async ({ ctx }) => {
      return await pushService.hasActivePushSubscription(ctx.user.id);
    }),

    // Get user's push subscriptions
    getSubscriptions: protectedProcedure.query(async ({ ctx }) => {
      const subs = await pushService.getUserSubscriptions(ctx.user.id);
      return subs.map((s) => ({
        id: s.id,
        endpoint: s.endpoint,
        userAgent: s.userAgent,
        createdAt: s.createdAt,
      }));
    }),

    // Send test notification (for testing)
    sendTest: protectedProcedure.mutation(async ({ ctx }) => {
      const result = await pushService.sendPushNotification(ctx.user.id, {
        title: "🏠 Notificación de prueba",
        body: "¡Las notificaciones push están funcionando correctamente!",
        data: {
          url: "/favorites",
          type: "test",
        },
      });
      return result;
    }),
  }),

  // ============================================
  // INVITATIONS ROUTER
  // ============================================
  invitations: router({
    // Create a new invitation (admin/agent only)
    create: agentProcedure
      .input(
        z.object({
          maxUses: z.number().optional(),
          expiresInDays: z.number().optional(),
        }).optional()
      )
      .mutation(async ({ ctx, input }) => {
        const expiresAt = input?.expiresInDays
          ? new Date(Date.now() + input.expiresInDays * 24 * 60 * 60 * 1000)
          : undefined;
        
        const invitation = await db.createInvitation(
          ctx.user.id,
          input?.maxUses,
          expiresAt
        );
        
        return invitation;
      }),

    // Get all invitations created by the current user
    getMyInvitations: agentProcedure.query(async ({ ctx }) => {
      return await db.getInvitationsByUser(ctx.user.id);
    }),

    // Validate an invitation code (public)
    validate: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(async ({ input }) => {
        const invitation = await db.getInvitationByCode(input.code);
        
        if (!invitation) {
          return { valid: false, reason: "Código de invitación no encontrado" };
        }
        
        if (!invitation.isActive) {
          return { valid: false, reason: "Esta invitación ya no está activa" };
        }
        
        if (invitation.expiresAt && new Date(invitation.expiresAt) < new Date()) {
          return { valid: false, reason: "Esta invitación ha expirado" };
        }
        
        if (invitation.maxUses && invitation.usedCount >= invitation.maxUses) {
          return { valid: false, reason: "Esta invitación ha alcanzado el límite de usos" };
        }
        
        return { valid: true, invitation };
      }),

    // Deactivate an invitation
    deactivate: agentProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Verify the invitation belongs to the user
        const invitations = await db.getInvitationsByUser(ctx.user.id);
        const invitation = invitations.find(i => i.id === input.id);
        
        if (!invitation && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "No tienes permiso para desactivar esta invitación" });
        }
        
        await db.deactivateInvitation(input.id);
        return { success: true };
      }),
  }),

  // ============================================
  // LEADS ROUTER
  // ============================================
  leads: router({
    // Register a new lead (public - from invitation form)
    register: publicProcedure
      .input(
        z.object({
          firstName: z.string().min(1, "El nombre es requerido"),
          lastName: z.string().min(1, "El apellido es requerido"),
          phone: z.string().min(1, "El celular es requerido"),
          email: z.string().email("Email inválido"),
          invitationCode: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        console.log("[leads.register] Starting registration for:", input.email);
        
        // Check if email already exists
        console.log("[leads.register] Checking if email exists...");
        const existingLead = await db.getLeadByEmail(input.email);
        if (existingLead) {
          console.log("[leads.register] Email already registered");
          throw new TRPCError({ code: "CONFLICT", message: "Este email ya está registrado" });
        }
        console.log("[leads.register] Email is available");
        
        let invitationId: number | undefined;
        let invitedBy: number | undefined;
        
        // Validate invitation code if provided
        if (input.invitationCode) {
          console.log("[leads.register] Validating invitation code:", input.invitationCode);
          const invitation = await db.getInvitationByCode(input.invitationCode);
          
          if (invitation && invitation.isActive) {
            // Check expiration
            if (!invitation.expiresAt || new Date(invitation.expiresAt) > new Date()) {
              // Check max uses
              if (!invitation.maxUses || invitation.usedCount < invitation.maxUses) {
                invitationId = invitation.id;
                invitedBy = invitation.createdBy;
                console.log("[leads.register] Valid invitation, invitedBy:", invitedBy);
                
                // Increment usage count
                await db.incrementInvitationUsage(invitation.id);
              }
            }
          }
        }
        
        try {
          console.log("[leads.register] Creating lead in database...");
          const lead = await db.createLead({
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone,
            email: input.email,
            invitationId,
            invitedBy,
          });
          console.log("[leads.register] Lead created:", lead ? lead.id : "NO LEAD RETURNED");
          
          // Notify owner about new lead registration
          try {
            await notifyOwner({
              title: `🎉 Nuevo lead registrado: ${input.firstName} ${input.lastName}`,
              content: `Se ha registrado un nuevo lead a través del sistema de invitaciones.\n\n` +
                `**Datos del lead:**\n` +
                `- Nombre: ${input.firstName} ${input.lastName}\n` +
                `- Email: ${input.email}\n` +
                `- Teléfono: ${input.phone}\n` +
                (input.invitationCode ? `- Código de invitación: ${input.invitationCode}\n` : '') +
                `\n¡Contáctalo pronto para convertirlo en cliente!`,
            });
          } catch (error) {
            // Don't fail the registration if notification fails
            console.error("[leads.register] Failed to send notification:", error);
          }
          
          console.log("[leads.register] Registration completed successfully");
          return { success: true, lead };
        } catch (error) {
          console.error("[leads.register] ERROR during registration:", error);
          throw new TRPCError({ 
            code: "INTERNAL_SERVER_ERROR", 
            message: "Error al registrar. Por favor intenta de nuevo." 
          });
        }
      }),

    // Get all leads (admin only)
    getAll: adminProcedure.query(async () => {
      return await db.getAllLeads();
    }),

    // Get leads invited by the current user
    getMyLeads: agentProcedure.query(async ({ ctx }) => {
      return await db.getLeadsByInviter(ctx.user.id);
    }),

    // Update lead status
    updateStatus: agentProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["new", "contacted", "interested", "not_interested", "converted"]),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify the lead belongs to the user (or user is admin)
        const lead = await db.getLeadById(input.id);
        
        if (!lead) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Lead no encontrado" });
        }
        
        if (lead.invitedBy !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "No tienes permiso para modificar este lead" });
        }
        
        await db.updateLeadStatus(input.id, input.status, input.notes);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
