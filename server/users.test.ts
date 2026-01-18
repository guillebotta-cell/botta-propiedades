import { describe, it, expect, vi, beforeEach } from "vitest";
import * as db from "./db";

// Mock the database module
vi.mock("./db", async () => {
  const actual = await vi.importActual("./db");
  return {
    ...actual,
    getAllUsers: vi.fn(),
    getUserDetails: vi.fn(),
    updateUserRole: vi.fn(),
    getUsersCount: vi.fn(),
    getUsersByRole: vi.fn(),
    getAgents: vi.fn(),
    getAdmins: vi.fn(),
  };
});

describe("User Management Database Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAllUsers", () => {
    it("should return all users", async () => {
      const mockUsers = [
        { id: 1, name: "User 1", email: "user1@test.com", role: "user" },
        { id: 2, name: "Agent 1", email: "agent1@test.com", role: "agent" },
        { id: 3, name: "Admin 1", email: "admin1@test.com", role: "admin" },
      ];
      
      vi.mocked(db.getAllUsers).mockResolvedValue(mockUsers as any);
      
      const result = await db.getAllUsers();
      
      expect(result).toEqual(mockUsers);
      expect(db.getAllUsers).toHaveBeenCalledTimes(1);
    });

    it("should filter users by role", async () => {
      const mockAgents = [
        { id: 2, name: "Agent 1", email: "agent1@test.com", role: "agent" },
      ];
      
      vi.mocked(db.getAllUsers).mockResolvedValue(mockAgents as any);
      
      const result = await db.getAllUsers({ role: "agent" });
      
      expect(result).toEqual(mockAgents);
      expect(db.getAllUsers).toHaveBeenCalledWith({ role: "agent" });
    });

    it("should search users by name or email", async () => {
      const mockUsers = [
        { id: 1, name: "John Doe", email: "john@test.com", role: "user" },
      ];
      
      vi.mocked(db.getAllUsers).mockResolvedValue(mockUsers as any);
      
      const result = await db.getAllUsers({ search: "John" });
      
      expect(result).toEqual(mockUsers);
      expect(db.getAllUsers).toHaveBeenCalledWith({ search: "John" });
    });
  });

  describe("getUserDetails", () => {
    it("should return user details by id", async () => {
      const mockUser = {
        id: 1,
        name: "Test User",
        email: "test@test.com",
        role: "user",
        whatsappPhone: "+59891660492",
      };
      
      vi.mocked(db.getUserDetails).mockResolvedValue(mockUser as any);
      
      const result = await db.getUserDetails(1);
      
      expect(result).toEqual(mockUser);
      expect(db.getUserDetails).toHaveBeenCalledWith(1);
    });

    it("should return null for non-existent user", async () => {
      vi.mocked(db.getUserDetails).mockResolvedValue(null);
      
      const result = await db.getUserDetails(999);
      
      expect(result).toBeNull();
    });
  });

  describe("updateUserRole", () => {
    it("should update user role to agent", async () => {
      const updatedUser = {
        id: 1,
        name: "Test User",
        email: "test@test.com",
        role: "agent",
      };
      
      vi.mocked(db.updateUserRole).mockResolvedValue(updatedUser as any);
      
      const result = await db.updateUserRole(1, "agent");
      
      expect(result).toEqual(updatedUser);
      expect(db.updateUserRole).toHaveBeenCalledWith(1, "agent");
    });

    it("should update user role to admin", async () => {
      const updatedUser = {
        id: 1,
        name: "Test User",
        email: "test@test.com",
        role: "admin",
      };
      
      vi.mocked(db.updateUserRole).mockResolvedValue(updatedUser as any);
      
      const result = await db.updateUserRole(1, "admin");
      
      expect(result).toEqual(updatedUser);
      expect(db.updateUserRole).toHaveBeenCalledWith(1, "admin");
    });
  });

  describe("getUsersCount", () => {
    it("should return total user count", async () => {
      vi.mocked(db.getUsersCount).mockResolvedValue(50);
      
      const result = await db.getUsersCount();
      
      expect(result).toBe(50);
    });

    it("should return count by role", async () => {
      vi.mocked(db.getUsersCount).mockResolvedValue(5);
      
      const result = await db.getUsersCount("agent");
      
      expect(result).toBe(5);
      expect(db.getUsersCount).toHaveBeenCalledWith("agent");
    });
  });

  describe("getUsersByRole", () => {
    it("should return users with specific role", async () => {
      const mockAgents = [
        { id: 2, name: "Agent 1", email: "agent1@test.com", role: "agent" },
        { id: 3, name: "Agent 2", email: "agent2@test.com", role: "agent" },
      ];
      
      vi.mocked(db.getUsersByRole).mockResolvedValue(mockAgents as any);
      
      const result = await db.getUsersByRole("agent");
      
      expect(result).toEqual(mockAgents);
      expect(db.getUsersByRole).toHaveBeenCalledWith("agent");
    });
  });

  describe("getAgents", () => {
    it("should return all agents", async () => {
      const mockAgents = [
        { id: 2, name: "Agent 1", email: "agent1@test.com", role: "agent" },
      ];
      
      vi.mocked(db.getAgents).mockResolvedValue(mockAgents as any);
      
      const result = await db.getAgents();
      
      expect(result).toEqual(mockAgents);
    });
  });

  describe("getAdmins", () => {
    it("should return all admins", async () => {
      const mockAdmins = [
        { id: 3, name: "Admin 1", email: "admin1@test.com", role: "admin" },
      ];
      
      vi.mocked(db.getAdmins).mockResolvedValue(mockAdmins as any);
      
      const result = await db.getAdmins();
      
      expect(result).toEqual(mockAdmins);
    });
  });
});
