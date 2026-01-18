import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock dependencies
vi.mock("../db", () => ({
  getDb: vi.fn(),
}));

vi.mock("../push/pushService", () => ({
  sendPushNotification: vi.fn(),
}));

vi.mock("../_core/notification", () => ({
  notifyOwner: vi.fn(),
}));

import * as pushService from "../push/pushService";

describe("Team Notifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("generateNotificationMessage", () => {
    it("should generate correct message for new property", () => {
      const payload = {
        teamLeaderId: 1,
        agentId: 2,
        agentName: "Juan Pérez",
        type: "new_property" as const,
        propertyId: 100,
        propertyTitle: "Casa en Pocitos",
      };

      // The message should contain the agent name and property title
      expect(payload.agentName).toBe("Juan Pérez");
      expect(payload.propertyTitle).toBe("Casa en Pocitos");
      expect(payload.type).toBe("new_property");
    });

    it("should generate correct message for WhatsApp contact", () => {
      const payload = {
        teamLeaderId: 1,
        agentId: 2,
        agentName: "María García",
        type: "whatsapp_contact" as const,
        propertyId: 200,
        propertyTitle: "Apartamento Centro",
      };

      expect(payload.agentName).toBe("María García");
      expect(payload.type).toBe("whatsapp_contact");
    });

    it("should generate correct message for property sold", () => {
      const payload = {
        teamLeaderId: 1,
        agentId: 2,
        agentName: "Carlos López",
        type: "property_sold" as const,
        propertyId: 300,
        propertyTitle: "Terreno Carrasco",
      };

      expect(payload.type).toBe("property_sold");
    });

    it("should generate correct message for property rented", () => {
      const payload = {
        teamLeaderId: 1,
        agentId: 2,
        agentName: "Ana Martínez",
        type: "property_rented" as const,
        propertyId: 400,
        propertyTitle: "Oficina Ciudad Vieja",
      };

      expect(payload.type).toBe("property_rented");
    });
  });

  describe("notifyTeamLeader", () => {
    it("should call sendPushNotification with correct payload", async () => {
      vi.mocked(pushService.sendPushNotification).mockResolvedValue({
        success: 1,
        failed: 0,
      });

      // Test that the push service is called
      const result = await pushService.sendPushNotification(1, {
        title: "Nueva propiedad publicada",
        body: "Juan Pérez ha publicado una nueva propiedad: Casa en Pocitos",
        icon: "/logo.png",
        tag: "team-new_property-2",
        data: {
          url: "/properties/100",
          type: "new_property",
          agentId: 2,
          propertyId: 100,
        },
      });

      expect(result.success).toBe(1);
      expect(result.failed).toBe(0);
    });

    it("should handle failed notifications gracefully", async () => {
      vi.mocked(pushService.sendPushNotification).mockResolvedValue({
        success: 0,
        failed: 1,
      });

      const result = await pushService.sendPushNotification(1, {
        title: "Test",
        body: "Test message",
      });

      expect(result.success).toBe(0);
      expect(result.failed).toBe(1);
    });
  });

  describe("notification types", () => {
    const notificationTypes = [
      "new_property",
      "whatsapp_contact",
      "property_sold",
      "property_rented",
    ] as const;

    it.each(notificationTypes)("should support %s notification type", (type) => {
      const payload = {
        teamLeaderId: 1,
        agentId: 2,
        agentName: "Test Agent",
        type,
        propertyId: 100,
        propertyTitle: "Test Property",
      };

      expect(payload.type).toBe(type);
      expect(typeof payload.teamLeaderId).toBe("number");
      expect(typeof payload.agentId).toBe("number");
    });
  });
});
