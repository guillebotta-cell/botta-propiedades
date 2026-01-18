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

describe("push notifications router", () => {
  describe("push.getVapidPublicKey", () => {
    it("returns VAPID public key for any user", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.push.getVapidPublicKey();
      expect(result).toHaveProperty("publicKey");
      expect(typeof result.publicKey).toBe("string");
    });

    it("returns VAPID public key for authenticated user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.push.getVapidPublicKey();
      expect(result).toHaveProperty("publicKey");
    });
  });

  describe("push.subscribe", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.push.subscribe({
          endpoint: "https://fcm.googleapis.com/fcm/send/test",
          keys: {
            p256dh: "test-p256dh-key",
            auth: "test-auth-key",
          },
        })
      ).rejects.toThrow("Please login");
    });

    it("accepts valid subscription data", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.push.subscribe({
        endpoint: "https://fcm.googleapis.com/fcm/send/test-endpoint",
        keys: {
          p256dh: "test-p256dh-key-value",
          auth: "test-auth-key-value",
        },
        userAgent: "Test Browser",
      });

      expect(result).toHaveProperty("success", true);
    });

    it("accepts subscription without userAgent", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.push.subscribe({
        endpoint: "https://fcm.googleapis.com/fcm/send/test-endpoint-2",
        keys: {
          p256dh: "test-p256dh-key-value-2",
          auth: "test-auth-key-value-2",
        },
      });

      expect(result).toHaveProperty("success", true);
    });
  });

  describe("push.unsubscribe", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.push.unsubscribe({
          endpoint: "https://fcm.googleapis.com/fcm/send/test",
        })
      ).rejects.toThrow("Please login");
    });
  });

  describe("push.hasSubscription", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.push.hasSubscription()).rejects.toThrow("Please login");
    });

    it("returns boolean for authenticated user", async () => {
      const ctx = createAuthContext(999);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.push.hasSubscription();
      expect(typeof result).toBe("boolean");
    });
  });

  describe("push.getSubscriptions", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.push.getSubscriptions()).rejects.toThrow("Please login");
    });

    it("returns array for authenticated user", async () => {
      const ctx = createAuthContext(999);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.push.getSubscriptions();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("push.sendTest", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.push.sendTest()).rejects.toThrow("Please login");
    });

    it("returns result for authenticated user", async () => {
      const ctx = createAuthContext(999);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.push.sendTest();
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("failed");
    });
  });
});
