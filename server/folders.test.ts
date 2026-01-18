import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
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
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("folders router", () => {
  describe("folders.getAll", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.folders.getAll()).rejects.toThrow("Please login");
    });

    it("returns empty array for user with no folders", async () => {
      const ctx = createAuthContext(999);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.folders.getAll();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("folders.create", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.folders.create({
          name: "Test Folder",
          color: "#3b82f6",
          icon: "folder",
        })
      ).rejects.toThrow("Please login");
    });

    it("validates folder name is required", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.folders.create({
          name: "",
          color: "#3b82f6",
          icon: "folder",
        })
      ).rejects.toThrow();
    });

    it("validates folder name max length", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const longName = "a".repeat(101);
      await expect(
        caller.folders.create({
          name: longName,
          color: "#3b82f6",
          icon: "folder",
        })
      ).rejects.toThrow();
    });
  });

  describe("folders.update", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.folders.update({
          id: 1,
          name: "Updated Folder",
        })
      ).rejects.toThrow("Please login");
    });
  });

  describe("folders.delete", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.folders.delete({ id: 1 })
      ).rejects.toThrow("Please login");
    });
  });

  describe("folders.addFavorite", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.folders.addFavorite({
          folderId: 1,
          favoriteId: 1,
        })
      ).rejects.toThrow("Please login");
    });
  });

  describe("folders.removeFavorite", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.folders.removeFavorite({
          folderId: 1,
          favoriteId: 1,
        })
      ).rejects.toThrow("Please login");
    });
  });

  describe("folders.getFavorites", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.folders.getFavorites({ folderId: 1 })
      ).rejects.toThrow("Please login");
    });
  });
});

describe("favorites router - folder integration", () => {
  describe("favorites.getByFolders", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.favorites.getByFolders()).rejects.toThrow("Please login");
    });

    it("returns organized data structure for authenticated user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.favorites.getByFolders();
      expect(result).toHaveProperty("unorganized");
      expect(result).toHaveProperty("folders");
      expect(Array.isArray(result.unorganized)).toBe(true);
      expect(Array.isArray(result.folders)).toBe(true);
    });
  });

  describe("favorites.getFavoriteId", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.favorites.getFavoriteId({ propertyId: 1 })
      ).rejects.toThrow("Please login");
    });
  });
});
