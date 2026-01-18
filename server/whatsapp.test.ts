import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import {
  formatPhoneForWhatsApp,
  generatePriceChangeMessage,
  generateWhatsAppLink,
} from "./whatsapp/notificationService";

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

describe("WhatsApp notification service", () => {
  describe("formatPhoneForWhatsApp", () => {
    it("removes + prefix from phone number", () => {
      expect(formatPhoneForWhatsApp("+59899123456")).toBe("59899123456");
    });

    it("removes spaces and dashes", () => {
      expect(formatPhoneForWhatsApp("+598 99 123-456")).toBe("59899123456");
    });

    it("adds Uruguay country code for local numbers starting with 0", () => {
      expect(formatPhoneForWhatsApp("099123456")).toBe("59899123456");
    });

    it("adds Uruguay country code for short numbers", () => {
      expect(formatPhoneForWhatsApp("99123456")).toBe("59899123456");
    });

    it("handles numbers with country code without +", () => {
      expect(formatPhoneForWhatsApp("59899123456")).toBe("59899123456");
    });
  });

  describe("generatePriceChangeMessage", () => {
    it("generates message for price decrease", () => {
      const message = generatePriceChangeMessage({
        userId: 1,
        propertyId: 123,
        propertyTitle: "Casa en Carrasco",
        propertyAddress: "Av. Italia 1234, Montevideo",
        oldPrice: 200000,
        newPrice: 180000,
        changePercentage: -10,
      });

      expect(message).toContain("📉");
      expect(message).toContain("bajó");
      expect(message).toContain("Casa en Carrasco");
      expect(message).toContain("10.0%");
      expect(message).toContain("200,000");
      expect(message).toContain("180,000");
    });

    it("generates message for price increase", () => {
      const message = generatePriceChangeMessage({
        userId: 1,
        propertyId: 123,
        propertyTitle: "Apartamento en Pocitos",
        propertyAddress: "Rambla 567, Montevideo",
        oldPrice: 150000,
        newPrice: 165000,
        changePercentage: 10,
      });

      expect(message).toContain("📈");
      expect(message).toContain("subió");
      expect(message).toContain("Apartamento en Pocitos");
    });

    it("includes property link", () => {
      const message = generatePriceChangeMessage({
        userId: 1,
        propertyId: 456,
        propertyTitle: "Test Property",
        propertyAddress: "Test Address",
        oldPrice: 100000,
        newPrice: 90000,
        changePercentage: -10,
      });

      expect(message).toContain("/properties/456");
    });
  });

  describe("generateWhatsAppLink", () => {
    it("generates valid wa.me link", () => {
      const link = generateWhatsAppLink("+59899123456", "Hello World");
      expect(link).toContain("wa.me/59899123456");
      expect(link).toContain("text=Hello%20World");
    });

    it("encodes special characters in message", () => {
      const link = generateWhatsAppLink("+59899123456", "Price: $100,000");
      expect(link).toContain("text=Price%3A%20%24100%2C000");
    });
  });
});

describe("WhatsApp notifications router", () => {
  describe("notifications.updateWhatsAppPhone", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.notifications.updateWhatsAppPhone({ phone: "+59899123456" })
      ).rejects.toThrow("Please login");
    });

    it("accepts valid phone number", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notifications.updateWhatsAppPhone({
        phone: "+59899123456",
      });

      expect(result).toHaveProperty("success", true);
    });

    it("accepts null to remove phone", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notifications.updateWhatsAppPhone({
        phone: null,
      });

      expect(result).toHaveProperty("success", true);
    });
  });

  describe("notifications.getPendingWhatsAppNotifications", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.notifications.getPendingWhatsAppNotifications()
      ).rejects.toThrow("Please login");
    });

    it("returns array for authenticated user", async () => {
      const ctx = createAuthContext(999);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notifications.getPendingWhatsAppNotifications();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("notifications.clearPendingWhatsAppNotifications", () => {
    it("requires authentication", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.notifications.clearPendingWhatsAppNotifications()
      ).rejects.toThrow("Please login");
    });

    it("returns success for authenticated user", async () => {
      const ctx = createAuthContext(999);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notifications.clearPendingWhatsAppNotifications();
      expect(result).toHaveProperty("success", true);
    });
  });

  describe("notifications.getPreferences includes WhatsApp fields", () => {
    it("returns whatsappNotifications field", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notifications.getPreferences();
      expect(result).toHaveProperty("whatsappNotifications");
      expect(result).toHaveProperty("whatsappPhone");
    });
  });
});
