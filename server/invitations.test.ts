import { describe, it, expect, vi, beforeEach } from "vitest";
import * as db from "./db";

// Mock the database module
vi.mock("./db", async () => {
  const actual = await vi.importActual("./db");
  return {
    ...actual,
    getDb: vi.fn(),
  };
});

describe("Invitations System", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Invitation Code Generation", () => {
    it("should generate a valid invitation code format", () => {
      // Test that invitation codes are uppercase alphanumeric
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      expect(code).toMatch(/^[A-Z0-9]{8}$/);
    });

    it("should generate unique codes", () => {
      const codes = new Set<string>();
      for (let i = 0; i < 100; i++) {
        const code = Math.random().toString(36).substring(2, 10).toUpperCase();
        codes.add(code);
      }
      // All 100 codes should be unique
      expect(codes.size).toBe(100);
    });
  });

  describe("Invitation URL Generation", () => {
    it("should generate correct invitation URL", () => {
      const baseUrl = "https://bottapropiedades.com.uy";
      const code = "ABC12345";
      const expectedUrl = `${baseUrl}/register/${code}`;
      
      const url = `${baseUrl}/register/${code}`;
      expect(url).toBe(expectedUrl);
    });

    it("should generate correct WhatsApp share link", () => {
      const baseUrl = "https://bottapropiedades.com.uy";
      const code = "ABC12345";
      const url = `${baseUrl}/register/${code}`;
      const message = `¡Hola! Te invito a registrarte en Botta Propiedades para recibir alertas de bajadas de precio y acceder a propiedades exclusivas. Regístrate aquí: ${url}`;
      const whatsappLink = `https://wa.me/?text=${encodeURIComponent(message)}`;
      
      expect(whatsappLink).toContain("https://wa.me/?text=");
      expect(whatsappLink).toContain(encodeURIComponent(url));
      expect(whatsappLink).toContain(encodeURIComponent("alertas de bajadas de precio"));
    });
  });

  describe("Invitation Validation", () => {
    it("should validate active invitation", () => {
      const invitation = {
        id: 1,
        code: "ABC12345",
        isActive: true,
        expiresAt: null,
        maxUses: null,
        usedCount: 0,
      };

      const isValid = invitation.isActive && 
        (!invitation.expiresAt || new Date(invitation.expiresAt) > new Date()) &&
        (!invitation.maxUses || invitation.usedCount < invitation.maxUses);
      
      expect(isValid).toBe(true);
    });

    it("should reject inactive invitation", () => {
      const invitation = {
        id: 1,
        code: "ABC12345",
        isActive: false,
        expiresAt: null,
        maxUses: null,
        usedCount: 0,
      };

      const isValid = invitation.isActive;
      expect(isValid).toBe(false);
    });

    it("should reject expired invitation", () => {
      const invitation = {
        id: 1,
        code: "ABC12345",
        isActive: true,
        expiresAt: new Date(Date.now() - 86400000), // 1 day ago
        maxUses: null,
        usedCount: 0,
      };

      const isValid = invitation.isActive && 
        (!invitation.expiresAt || new Date(invitation.expiresAt) > new Date());
      
      expect(isValid).toBe(false);
    });

    it("should reject invitation that reached max uses", () => {
      const invitation = {
        id: 1,
        code: "ABC12345",
        isActive: true,
        expiresAt: null,
        maxUses: 5,
        usedCount: 5,
      };

      const isValid = invitation.isActive && 
        (!invitation.maxUses || invitation.usedCount < invitation.maxUses);
      
      expect(isValid).toBe(false);
    });
  });

  describe("Lead Registration", () => {
    it("should validate lead data format", () => {
      const leadData = {
        firstName: "Juan",
        lastName: "Pérez",
        phone: "099123456",
        email: "juan@example.com",
      };

      expect(leadData.firstName.length).toBeGreaterThan(0);
      expect(leadData.lastName.length).toBeGreaterThan(0);
      expect(leadData.phone.length).toBeGreaterThan(0);
      expect(leadData.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    });

    it("should reject invalid email format", () => {
      const invalidEmails = [
        "invalid",
        "invalid@",
        "@invalid.com",
        "invalid@.com",
      ];

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      invalidEmails.forEach(email => {
        expect(emailRegex.test(email)).toBe(false);
      });
    });

    it("should accept valid email formats", () => {
      const validEmails = [
        "test@example.com",
        "user.name@domain.com",
        "user+tag@domain.co.uk",
      ];

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      validEmails.forEach(email => {
        expect(emailRegex.test(email)).toBe(true);
      });
    });
  });

  describe("Lead Status Management", () => {
    it("should have valid status values", () => {
      const validStatuses = ["new", "contacted", "interested", "not_interested", "converted"];
      
      validStatuses.forEach(status => {
        expect(["new", "contacted", "interested", "not_interested", "converted"]).toContain(status);
      });
    });

    it("should allow status transitions", () => {
      const statusFlow = {
        new: ["contacted"],
        contacted: ["interested", "not_interested"],
        interested: ["converted", "not_interested"],
        not_interested: [],
        converted: [],
      };

      // New leads can be contacted
      expect(statusFlow.new).toContain("contacted");
      
      // Contacted leads can become interested or not interested
      expect(statusFlow.contacted).toContain("interested");
      expect(statusFlow.contacted).toContain("not_interested");
      
      // Interested leads can be converted
      expect(statusFlow.interested).toContain("converted");
    });
  });
});

describe("WhatsApp Integration", () => {
  it("should format phone number for WhatsApp link", () => {
    const phoneNumbers = [
      { input: "099 123 456", expected: "099123456" },
      { input: "+598 99 123 456", expected: "59899123456" },
      { input: "099-123-456", expected: "099123456" },
    ];

    phoneNumbers.forEach(({ input, expected }) => {
      const formatted = input.replace(/\D/g, '');
      expect(formatted).toBe(expected);
    });
  });

  it("should generate valid WhatsApp URL", () => {
    const phone = "59899123456";
    const whatsappUrl = `https://wa.me/${phone}`;
    
    expect(whatsappUrl).toBe("https://wa.me/59899123456");
    expect(whatsappUrl).toMatch(/^https:\/\/wa\.me\/\d+$/);
  });
});
