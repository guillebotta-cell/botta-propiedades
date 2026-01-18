import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database module
vi.mock("./db", () => ({
  addFavorite: vi.fn().mockResolvedValue("fav_123"),
  removeFavorite: vi.fn().mockResolvedValue(undefined),
  getUserFavorites: vi.fn().mockResolvedValue([
    { id: 1, userId: 1, propertyId: 1, createdAt: new Date() },
  ]),
  getUserFavoriteProperties: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "Casa en Carrasco",
      price: 350000,
      currency: "USD",
      city: "Montevideo",
    },
  ]),
  isFavorite: vi.fn().mockImplementation((userId: number, propertyId: number) => {
    return Promise.resolve(propertyId === 1);
  }),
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

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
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

describe("favorites router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("add", () => {
    it("requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.favorites.add({ propertyId: 1 })
      ).rejects.toThrow("Please login");
    });

    it("adds property to favorites for authenticated user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.favorites.add({ propertyId: 1 });

      expect(result.success).toBe(true);
    });
  });

  describe("remove", () => {
    it("requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.favorites.remove({ propertyId: 1 })
      ).rejects.toThrow("Please login");
    });

    it("removes property from favorites for authenticated user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.favorites.remove({ propertyId: 1 });

      expect(result.success).toBe(true);
    });
  });

  describe("getAll", () => {
    it("requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.favorites.getAll()).rejects.toThrow("Please login");
    });

    it("returns user favorites", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.favorites.getAll();

      expect(result).toHaveLength(1);
      expect(result[0].propertyId).toBe(1);
    });
  });

  describe("getProperties", () => {
    it("requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.favorites.getProperties()).rejects.toThrow("Please login");
    });

    it("returns favorite properties with details", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.favorites.getProperties();

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Casa en Carrasco");
    });
  });

  describe("isFavorite", () => {
    it("requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.favorites.isFavorite({ propertyId: 1 })
      ).rejects.toThrow("Please login");
    });

    it("returns true for favorited property", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.favorites.isFavorite({ propertyId: 1 });

      expect(result).toBe(true);
    });

    it("returns false for non-favorited property", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.favorites.isFavorite({ propertyId: 999 });

      expect(result).toBe(false);
    });
  });
});
