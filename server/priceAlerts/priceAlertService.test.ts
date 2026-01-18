import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateWhatsAppNotification,
  PriceChangeInfo,
  UserToNotify,
} from "./priceAlertService";
import {
  formatPhoneForWhatsApp,
  generatePriceChangeMessage,
  generateWhatsAppLink,
} from "../whatsapp/notificationService";

describe("Price Alert Service", () => {
  describe("formatPhoneForWhatsApp", () => {
    it("should remove + prefix from phone number", () => {
      expect(formatPhoneForWhatsApp("+59899123456")).toBe("59899123456");
    });

    it("should remove spaces and dashes", () => {
      expect(formatPhoneForWhatsApp("+598 99 123-456")).toBe("59899123456");
    });

    it("should add Uruguay country code for short numbers", () => {
      expect(formatPhoneForWhatsApp("099123456")).toBe("59899123456");
    });

    it("should handle numbers starting with 0", () => {
      expect(formatPhoneForWhatsApp("099123456")).toBe("59899123456");
    });
  });

  describe("generatePriceChangeMessage", () => {
    it("should generate message for price decrease", () => {
      const message = generatePriceChangeMessage({
        userId: 1,
        propertyId: 123,
        propertyTitle: "Casa en Pocitos",
        propertyAddress: "Montevideo, Pocitos",
        oldPrice: 200000,
        newPrice: 180000,
        changePercentage: -10,
      });

      expect(message).toContain("bajó");
      expect(message).toContain("10.0%");
      expect(message).toContain("Casa en Pocitos");
      expect(message).toContain("200,000");
      expect(message).toContain("180,000");
      expect(message).toContain("📉");
    });

    it("should generate message for price increase", () => {
      const message = generatePriceChangeMessage({
        userId: 1,
        propertyId: 123,
        propertyTitle: "Apartamento Centro",
        propertyAddress: "Montevideo, Centro",
        oldPrice: 100000,
        newPrice: 110000,
        changePercentage: 10,
      });

      expect(message).toContain("subió");
      expect(message).toContain("📈");
    });

    it("should include property link", () => {
      const message = generatePriceChangeMessage({
        userId: 1,
        propertyId: 456,
        propertyTitle: "Test Property",
        propertyAddress: "Test Address",
        oldPrice: 100000,
        newPrice: 90000,
        changePercentage: -10,
      });

      expect(message).toContain("bottapropiedades.com.uy/properties/456");
    });
  });

  describe("generateWhatsAppLink", () => {
    it("should generate valid WhatsApp link", () => {
      const link = generateWhatsAppLink("+59899123456", "Test message");
      
      expect(link).toContain("wa.me/59899123456");
      expect(link).toContain("text=");
    });

    it("should encode message properly", () => {
      const link = generateWhatsAppLink("+59899123456", "Hello World!");
      
      expect(link).toContain(encodeURIComponent("Hello World!"));
    });
  });

  describe("generateWhatsAppNotification", () => {
    const mockUser: UserToNotify = {
      userId: 1,
      userName: "Test User",
      userEmail: "test@example.com",
      whatsappPhone: "+59899123456",
      whatsappEnabled: true,
      minChangePercentage: 5,
      priceChangeType: "both",
    };

    const mockPriceChange: PriceChangeInfo = {
      propertyId: 123,
      propertyTitle: "Casa Test",
      propertyAddress: "Montevideo",
      oldPrice: 200000,
      newPrice: 180000,
      changePercentage: -10,
      priceHistoryId: 1,
    };

    it("should generate notification for user with WhatsApp enabled", () => {
      const result = generateWhatsAppNotification(mockUser, mockPriceChange);

      expect(result).not.toBeNull();
      expect(result?.whatsappLink).toContain("wa.me/");
      expect(result?.message).toContain("Casa Test");
    });

    it("should return null if WhatsApp is disabled", () => {
      const userWithoutWhatsApp = { ...mockUser, whatsappEnabled: false };
      const result = generateWhatsAppNotification(userWithoutWhatsApp, mockPriceChange);

      expect(result).toBeNull();
    });

    it("should return null if no phone number", () => {
      const userWithoutPhone = { ...mockUser, whatsappPhone: null };
      const result = generateWhatsAppNotification(userWithoutPhone, mockPriceChange);

      expect(result).toBeNull();
    });
  });
});

describe("Price Alert Cron", () => {
  it("should export schedulePriceAlertsJob function", async () => {
    const { schedulePriceAlertsJob } = await import("../cron/priceAlertsCron");
    expect(typeof schedulePriceAlertsJob).toBe("function");
  });

  it("should export runPriceAlertsNow function", async () => {
    const { runPriceAlertsNow } = await import("../cron/priceAlertsCron");
    expect(typeof runPriceAlertsNow).toBe("function");
  });
});
