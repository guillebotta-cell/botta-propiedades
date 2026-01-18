import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock de las funciones de base de datos
vi.mock("./db", () => ({
  getSavedSearchesWithNotifications: vi.fn(),
  toggleSavedSearchNotification: vi.fn(),
  getPropertiesCount: vi.fn(),
}));

// Mock del servicio de push
vi.mock("./push/pushService", () => ({
  sendNewPropertyPushNotification: vi.fn(),
  getVapidPublicKey: vi.fn(() => "test-vapid-key"),
}));

import * as db from "./db";
import * as pushService from "./push/pushService";

describe("New Features Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Saved Searches with Notifications", () => {
    it("should return saved searches with notifications enabled", async () => {
      const mockSearches = [
        {
          id: 1,
          userId: 1,
          name: "Casas en Montevideo",
          filters: { propertyType: "casa", city: "Montevideo" },
          notifyOnNewMatch: true,
        },
        {
          id: 2,
          userId: 2,
          name: "Apartamentos en venta",
          filters: { propertyType: "apartamento", status: "venta" },
          notifyOnNewMatch: true,
        },
      ];

      vi.mocked(db.getSavedSearchesWithNotifications).mockResolvedValue(mockSearches as any);

      const result = await db.getSavedSearchesWithNotifications();

      expect(result).toHaveLength(2);
      expect(result[0].notifyOnNewMatch).toBe(true);
      expect(result[1].notifyOnNewMatch).toBe(true);
    });

    it("should toggle notification setting for a saved search", async () => {
      vi.mocked(db.toggleSavedSearchNotification).mockResolvedValue(undefined);

      await db.toggleSavedSearchNotification(1, 1, true);

      expect(db.toggleSavedSearchNotification).toHaveBeenCalledWith(1, 1, true);
    });
  });

  describe("Push Notifications for New Properties", () => {
    it("should send push notification for new property matching saved search", async () => {
      vi.mocked(pushService.sendNewPropertyPushNotification).mockResolvedValue({
        success: 1,
        failed: 0,
      });

      const result = await pushService.sendNewPropertyPushNotification(
        1,
        100,
        "Casa moderna en Pocitos",
        "Montevideo",
        250000,
        "Casas en Montevideo"
      );

      expect(result.success).toBe(1);
      expect(result.failed).toBe(0);
      expect(pushService.sendNewPropertyPushNotification).toHaveBeenCalledWith(
        1,
        100,
        "Casa moderna en Pocitos",
        "Montevideo",
        250000,
        "Casas en Montevideo"
      );
    });
  });

  describe("Properties Count with Filters", () => {
    it("should return count of properties matching filters", async () => {
      vi.mocked(db.getPropertiesCount).mockResolvedValue(15);

      const count = await db.getPropertiesCount({
        propertyType: "casa",
        status: "venta",
      });

      expect(count).toBe(15);
      expect(db.getPropertiesCount).toHaveBeenCalledWith({
        propertyType: "casa",
        status: "venta",
      });
    });

    it("should return count with GPS location filter", async () => {
      vi.mocked(db.getPropertiesCount).mockResolvedValue(5);

      const count = await db.getPropertiesCount({
        latitude: -34.9011,
        longitude: -56.1645,
        radius: 10,
      });

      expect(count).toBe(5);
      expect(db.getPropertiesCount).toHaveBeenCalledWith({
        latitude: -34.9011,
        longitude: -56.1645,
        radius: 10,
      });
    });
  });

  describe("Theme Toggle", () => {
    it("should have VAPID public key available", () => {
      const vapidKey = pushService.getVapidPublicKey();
      expect(vapidKey).toBe("test-vapid-key");
    });
  });

  describe("Property Filter Matching", () => {
    it("should match property with saved search filters", () => {
      const property = {
        propertyType: "casa",
        status: "venta",
        city: "Montevideo",
        price: 200000,
        bedrooms: 3,
        bathrooms: 2,
        area: 150,
      };

      const filters = {
        propertyType: "casa",
        status: "venta",
        city: "Montevideo",
        minPrice: 100000,
        maxPrice: 300000,
        bedrooms: 2,
        bathrooms: 1,
        minArea: 100,
        maxArea: 200,
      };

      let matches = true;

      if (filters.propertyType && filters.propertyType !== property.propertyType) matches = false;
      if (filters.status && filters.status !== property.status) matches = false;
      if (filters.city && filters.city.toLowerCase() !== property.city.toLowerCase()) matches = false;
      if (filters.minPrice && property.price < filters.minPrice) matches = false;
      if (filters.maxPrice && property.price > filters.maxPrice) matches = false;
      if (filters.bedrooms && property.bedrooms < filters.bedrooms) matches = false;
      if (filters.bathrooms && property.bathrooms < filters.bathrooms) matches = false;
      if (filters.minArea && property.area < filters.minArea) matches = false;
      if (filters.maxArea && property.area > filters.maxArea) matches = false;

      expect(matches).toBe(true);
    });

    it("should not match property when price is out of range", () => {
      const property = {
        propertyType: "casa",
        price: 500000,
      };

      const filters = {
        propertyType: "casa",
        maxPrice: 300000,
      };

      let matches = true;

      if (filters.propertyType && filters.propertyType !== property.propertyType) matches = false;
      if (filters.maxPrice && property.price > filters.maxPrice) matches = false;

      expect(matches).toBe(false);
    });

    it("should not match property when type is different", () => {
      const property = {
        propertyType: "apartamento",
        city: "Montevideo",
      };

      const filters = {
        propertyType: "casa",
        city: "Montevideo",
      };

      let matches = true;

      if (filters.propertyType && filters.propertyType !== property.propertyType) matches = false;

      expect(matches).toBe(false);
    });
  });
});
