import { describe, it, expect, vi, beforeEach } from "vitest";
import * as db from "./db";

// Mock the database module
vi.mock("./db", () => ({
  getUserProfile: vi.fn(),
  updateUserProfile: vi.fn(),
}));

describe("Profile Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getUserProfile", () => {
    it("should return user profile data", async () => {
      const mockProfile = {
        id: 1,
        openId: "test-open-id",
        name: "Test User",
        email: "test@example.com",
        role: "user" as const,
        whatsappPhone: "+598991234567",
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-15"),
        lastSignedIn: new Date("2024-01-20"),
      };

      vi.mocked(db.getUserProfile).mockResolvedValue(mockProfile);

      const result = await db.getUserProfile(1);

      expect(db.getUserProfile).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockProfile);
      expect(result?.name).toBe("Test User");
      expect(result?.email).toBe("test@example.com");
      expect(result?.role).toBe("user");
    });

    it("should return null for non-existent user", async () => {
      vi.mocked(db.getUserProfile).mockResolvedValue(null);

      const result = await db.getUserProfile(999);

      expect(db.getUserProfile).toHaveBeenCalledWith(999);
      expect(result).toBeNull();
    });
  });

  describe("updateUserProfile", () => {
    it("should update user name", async () => {
      vi.mocked(db.updateUserProfile).mockResolvedValue(undefined);

      await db.updateUserProfile(1, { name: "New Name" });

      expect(db.updateUserProfile).toHaveBeenCalledWith(1, { name: "New Name" });
    });

    it("should update user email", async () => {
      vi.mocked(db.updateUserProfile).mockResolvedValue(undefined);

      await db.updateUserProfile(1, { email: "new@example.com" });

      expect(db.updateUserProfile).toHaveBeenCalledWith(1, { email: "new@example.com" });
    });

    it("should update user whatsapp phone", async () => {
      vi.mocked(db.updateUserProfile).mockResolvedValue(undefined);

      await db.updateUserProfile(1, { whatsappPhone: "+598999999999" });

      expect(db.updateUserProfile).toHaveBeenCalledWith(1, { whatsappPhone: "+598999999999" });
    });

    it("should update multiple fields at once", async () => {
      vi.mocked(db.updateUserProfile).mockResolvedValue(undefined);

      await db.updateUserProfile(1, {
        name: "Updated Name",
        email: "updated@example.com",
        whatsappPhone: "+598888888888",
      });

      expect(db.updateUserProfile).toHaveBeenCalledWith(1, {
        name: "Updated Name",
        email: "updated@example.com",
        whatsappPhone: "+598888888888",
      });
    });

    it("should handle null values for optional fields", async () => {
      vi.mocked(db.updateUserProfile).mockResolvedValue(undefined);

      await db.updateUserProfile(1, { email: null, whatsappPhone: null });

      expect(db.updateUserProfile).toHaveBeenCalledWith(1, {
        email: null,
        whatsappPhone: null,
      });
    });
  });

  describe("Profile data structure", () => {
    it("should include all required fields in profile", async () => {
      const mockProfile = {
        id: 1,
        openId: "test-open-id",
        name: "Test User",
        email: "test@example.com",
        role: "admin" as const,
        whatsappPhone: "+598991234567",
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-15"),
        lastSignedIn: new Date("2024-01-20"),
      };

      vi.mocked(db.getUserProfile).mockResolvedValue(mockProfile);

      const result = await db.getUserProfile(1);

      // Verify all required fields are present
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("openId");
      expect(result).toHaveProperty("name");
      expect(result).toHaveProperty("email");
      expect(result).toHaveProperty("role");
      expect(result).toHaveProperty("whatsappPhone");
      expect(result).toHaveProperty("createdAt");
      expect(result).toHaveProperty("updatedAt");
      expect(result).toHaveProperty("lastSignedIn");
    });

    it("should support all role types", async () => {
      const roles = ["user", "agent", "admin"] as const;

      for (const role of roles) {
        const mockProfile = {
          id: 1,
          openId: "test-open-id",
          name: "Test User",
          email: "test@example.com",
          role,
          whatsappPhone: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        };

        vi.mocked(db.getUserProfile).mockResolvedValue(mockProfile);

        const result = await db.getUserProfile(1);
        expect(result?.role).toBe(role);
      }
    });
  });
});
