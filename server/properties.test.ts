import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database module
vi.mock("./db", () => ({
  getAllProperties: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "Casa en Carrasco",
      description: "Hermosa casa",
      propertyType: "casa",
      status: "venta",
      price: 350000,
      currency: "USD",
      address: "Av. Italia 1234",
      city: "Montevideo",
      country: "Uruguay",
      bedrooms: 4,
      bathrooms: 3,
      area: 250,
      agentId: 1,
      featured: true,
      views: 100,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  getFeaturedProperties: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "Casa en Carrasco",
      price: 350000,
      currency: "USD",
      featured: true,
    },
  ]),
  getPropertyById: vi.fn().mockImplementation((id: number) => {
    if (id === 1) {
      return Promise.resolve({
        id: 1,
        title: "Casa en Carrasco",
        description: "Hermosa casa",
        propertyType: "casa",
        status: "venta",
        price: 350000,
        currency: "USD",
        address: "Av. Italia 1234",
        city: "Montevideo",
        country: "Uruguay",
        bedrooms: 4,
        bathrooms: 3,
        area: 250,
        agentId: 1,
        featured: true,
        views: 100,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    return Promise.resolve(null);
  }),
  searchProperties: vi.fn().mockResolvedValue([]),
  filterProperties: vi.fn().mockResolvedValue([]),
  getDistinctCities: vi.fn().mockResolvedValue(["Montevideo", "Punta del Este"]),
  recordPropertyView: vi.fn().mockResolvedValue(undefined),
  getUserRecentlyViewed: vi.fn().mockResolvedValue([]),
  createProperty: vi.fn().mockResolvedValue(1),
  updateProperty: vi.fn().mockResolvedValue(undefined),
  deleteProperty: vi.fn().mockResolvedValue(undefined),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAuthContext(role: "user" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    stripeCustomerId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("properties router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAll", () => {
    it("returns all properties for public users", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.getAll();

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Casa en Carrasco");
    });
  });

  describe("getFeatured", () => {
    it("returns featured properties with default limit", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.getFeatured();

      expect(result).toHaveLength(1);
      expect(result[0].featured).toBe(true);
    });

    it("accepts custom limit parameter", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.getFeatured({ limit: 3 });

      expect(result).toBeDefined();
    });
  });

  describe("getById", () => {
    it("returns property when found", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.getById({ id: 1 });

      expect(result).toBeDefined();
      expect(result?.title).toBe("Casa en Carrasco");
    });

    it("returns null when property not found", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.getById({ id: 999 });

      expect(result).toBeNull();
    });
  });

  describe("getCities", () => {
    it("returns distinct cities", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.getCities();

      expect(result).toContain("Montevideo");
      expect(result).toContain("Punta del Este");
    });
  });

  describe("recordView", () => {
    it("records property view for public users", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.recordView({ propertyId: 1 });

      expect(result.success).toBe(true);
    });
  });

  describe("agent procedures", () => {
    it("create requires agent role", async () => {
      const ctx = createAuthContext("user");
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.properties.create({
          title: "New Property",
          description: "Description",
          propertyType: "casa",
          price: 100000,
          address: "Test Address",
          city: "Montevideo",
        })
      ).rejects.toThrow("Acceso de agente requerido");
    });

    it("admin can create property", async () => {
      const ctx = createAuthContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.create({
        title: "New Property",
        description: "Description",
        propertyType: "casa",
        price: 100000,
        address: "Test Address",
        city: "Montevideo",
      });

      expect(result.success).toBe(true);
    });
  });
});
