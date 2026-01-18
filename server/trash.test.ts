import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database functions
vi.mock("./db", () => ({
  getDeletedProperties: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "Deleted Property 1",
      propertyType: "casa",
      price: 100000,
      currency: "USD",
      deletedAt: new Date("2024-01-15"),
    },
    {
      id: 2,
      title: "Deleted Property 2",
      propertyType: "apartamento",
      price: 50000,
      currency: "USD",
      deletedAt: new Date("2024-01-16"),
    },
  ]),
  restoreProperty: vi.fn().mockResolvedValue({ success: true }),
  permanentlyDeleteProperty: vi.fn().mockResolvedValue({ success: true }),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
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

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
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

describe("trash/recycle bin router", () => {
  describe("properties.getDeleted", () => {
    it("returns deleted properties for admin users", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.getDeleted({});

      expect(result).toHaveLength(2);
      expect(result[0].title).toBe("Deleted Property 1");
      expect(result[1].title).toBe("Deleted Property 2");
    });

    it("accepts filter parameters", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.getDeleted({
        dateFilter: "week",
        propertyType: "casa",
        minPrice: 50000,
        maxPrice: 200000,
      });

      expect(result).toBeDefined();
    });

    it("throws FORBIDDEN error for non-agent users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.properties.getDeleted()).rejects.toThrow(
        "Acceso de agente requerido"
      );
    });
  });

  describe("properties.restore", () => {
    it("restores a deleted property for admin users", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.restore({ id: 1 });

      expect(result).toEqual({ success: true });
    });

    it("throws FORBIDDEN error for non-agent users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.properties.restore({ id: 1 })).rejects.toThrow(
        "Acceso de agente requerido"
      );
    });
  });

  describe("properties.permanentDelete", () => {
    it("permanently deletes a property for admin users", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.permanentDelete({ id: 1 });

      expect(result).toEqual({ success: true });
    });

    it("throws FORBIDDEN error for non-agent users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.properties.permanentDelete({ id: 1 })).rejects.toThrow(
        "Acceso de agente requerido"
      );
    });
  });
});
