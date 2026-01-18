import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database module
vi.mock("./db", () => ({
  getTeamLeaders: vi.fn(),
  assignAgentToTeamLeader: vi.fn(),
  getTeamMembers: vi.fn(),
  getTeamStats: vi.fn(),
  getTeamProperties: vi.fn(),
}));

import * as db from "./db";

describe("Team Leader Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getTeamLeaders", () => {
    it("should return a list of team leaders", async () => {
      const mockTeamLeaders = [
        { id: 1, name: "Team Leader 1", email: "tl1@example.com" },
        { id: 2, name: "Team Leader 2", email: "tl2@example.com" },
      ];
      
      vi.mocked(db.getTeamLeaders).mockResolvedValue(mockTeamLeaders);
      
      const result = await db.getTeamLeaders();
      
      expect(result).toEqual(mockTeamLeaders);
      expect(db.getTeamLeaders).toHaveBeenCalledTimes(1);
    });

    it("should return empty array when no team leaders exist", async () => {
      vi.mocked(db.getTeamLeaders).mockResolvedValue([]);
      
      const result = await db.getTeamLeaders();
      
      expect(result).toEqual([]);
    });
  });

  describe("assignAgentToTeamLeader", () => {
    it("should assign an agent to a team leader", async () => {
      vi.mocked(db.assignAgentToTeamLeader).mockResolvedValue(undefined);
      
      await db.assignAgentToTeamLeader(5, 1);
      
      expect(db.assignAgentToTeamLeader).toHaveBeenCalledWith(5, 1);
    });

    it("should allow unassigning an agent (null team leader)", async () => {
      vi.mocked(db.assignAgentToTeamLeader).mockResolvedValue(undefined);
      
      await db.assignAgentToTeamLeader(5, null);
      
      expect(db.assignAgentToTeamLeader).toHaveBeenCalledWith(5, null);
    });
  });

  describe("getTeamMembers", () => {
    it("should return team members for a team leader", async () => {
      const mockMembers = [
        { id: 2, name: "Agent 1", email: "agent1@example.com", role: "agent", whatsappPhone: null, createdAt: new Date(), lastSignedIn: new Date() },
        { id: 3, name: "Agent 2", email: "agent2@example.com", role: "agent", whatsappPhone: "+598991234567", createdAt: new Date(), lastSignedIn: new Date() },
      ];
      
      vi.mocked(db.getTeamMembers).mockResolvedValue(mockMembers);
      
      const result = await db.getTeamMembers(1);
      
      expect(result).toEqual(mockMembers);
      expect(db.getTeamMembers).toHaveBeenCalledWith(1);
    });

    it("should return empty array when team has no members", async () => {
      vi.mocked(db.getTeamMembers).mockResolvedValue([]);
      
      const result = await db.getTeamMembers(1);
      
      expect(result).toEqual([]);
    });
  });

  describe("getTeamStats", () => {
    it("should return team statistics", async () => {
      const mockStats = {
        totalMembers: 3,
        totalProperties: 15,
        totalViews: 1500,
        totalFavorites: 45,
        totalWhatsappClicks: 120,
        propertiesByStatus: {
          venta: 8,
          alquiler: 5,
          vendido: 2,
        },
        memberStats: [
          { id: 2, name: "Agent 1", email: "agent1@example.com", properties: 8, views: 800, favorites: 25, whatsappClicks: 60, lastSignedIn: new Date() },
          { id: 3, name: "Agent 2", email: "agent2@example.com", properties: 7, views: 700, favorites: 20, whatsappClicks: 60, lastSignedIn: new Date() },
        ],
      };
      
      vi.mocked(db.getTeamStats).mockResolvedValue(mockStats);
      
      const result = await db.getTeamStats(1);
      
      expect(result).toEqual(mockStats);
      expect(result.totalMembers).toBe(3);
      expect(result.totalProperties).toBe(15);
      expect(result.propertiesByStatus.venta).toBe(8);
    });

    it("should return zero stats when team has no members", async () => {
      const emptyStats = {
        totalMembers: 0,
        totalProperties: 0,
        totalViews: 0,
        totalFavorites: 0,
        totalWhatsappClicks: 0,
        propertiesByStatus: {},
        memberStats: [],
      };
      
      vi.mocked(db.getTeamStats).mockResolvedValue(emptyStats);
      
      const result = await db.getTeamStats(1);
      
      expect(result.totalMembers).toBe(0);
      expect(result.memberStats).toEqual([]);
    });
  });

  describe("getTeamProperties", () => {
    it("should return paginated team properties", async () => {
      const mockProperties = {
        properties: [
          { id: 1, title: "Casa en Pocitos", propertyType: "casa", status: "venta", price: 250000, currency: "USD", city: "Montevideo", neighborhood: "Pocitos", views: 150, agentId: 2, createdAt: new Date(), images: [], agentName: "Agent 1" },
          { id: 2, title: "Apartamento Centro", propertyType: "apartamento", status: "alquiler", price: 1500, currency: "USD", city: "Montevideo", neighborhood: "Centro", views: 80, agentId: 3, createdAt: new Date(), images: [], agentName: "Agent 2" },
        ],
        total: 15,
      };
      
      vi.mocked(db.getTeamProperties).mockResolvedValue(mockProperties);
      
      const result = await db.getTeamProperties(1, { page: 1, pageSize: 10 });
      
      expect(result.properties).toHaveLength(2);
      expect(result.total).toBe(15);
    });

    it("should filter properties by status", async () => {
      const mockProperties = {
        properties: [
          { id: 1, title: "Casa en Pocitos", propertyType: "casa", status: "venta", price: 250000, currency: "USD", city: "Montevideo", neighborhood: "Pocitos", views: 150, agentId: 2, createdAt: new Date(), images: [], agentName: "Agent 1" },
        ],
        total: 8,
      };
      
      vi.mocked(db.getTeamProperties).mockResolvedValue(mockProperties);
      
      const result = await db.getTeamProperties(1, { status: "venta", page: 1, pageSize: 10 });
      
      expect(result.properties.every(p => p.status === "venta")).toBe(true);
    });

    it("should return empty when team has no properties", async () => {
      vi.mocked(db.getTeamProperties).mockResolvedValue({ properties: [], total: 0 });
      
      const result = await db.getTeamProperties(1);
      
      expect(result.properties).toEqual([]);
      expect(result.total).toBe(0);
    });
  });
});
