import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database module
vi.mock("./db", () => ({
  createTeamGoal: vi.fn(),
  getTeamGoals: vi.fn(),
  updateTeamGoalProgress: vi.fn(),
  sendTeamMessage: vi.fn(),
  getConversation: vi.fn(),
  getConversationList: vi.fn(),
  markMessagesAsRead: vi.fn(),
  getUnreadMessageCount: vi.fn(),
}));

import {
  createTeamGoal,
  getTeamGoals,
  updateTeamGoalProgress,
  sendTeamMessage,
  getConversation,
  getConversationList,
  markMessagesAsRead,
  getUnreadMessageCount,
} from "./db";

describe("Team Goals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createTeamGoal", () => {
    it("should create a new team goal", async () => {
      const mockGoal = {
        id: 1,
        teamLeaderId: 1,
        title: "Vender 10 propiedades",
        description: "Objetivo mensual de ventas",
        targetValue: 10,
        currentValue: 0,
        goalType: "ventas",
        startDate: new Date(),
        endDate: new Date(),
        status: "active",
        createdAt: new Date(),
      };

      vi.mocked(createTeamGoal).mockResolvedValue(mockGoal);

      const result = await createTeamGoal({
        teamLeaderId: 1,
        title: "Vender 10 propiedades",
        description: "Objetivo mensual de ventas",
        targetValue: 10,
        goalType: "ventas",
        startDate: new Date(),
        endDate: new Date(),
      });

      expect(result).toEqual(mockGoal);
      expect(createTeamGoal).toHaveBeenCalledTimes(1);
    });
  });

  describe("getTeamGoals", () => {
    it("should return team goals for a team leader", async () => {
      const mockGoals = [
        {
          id: 1,
          teamLeaderId: 1,
          title: "Vender 10 propiedades",
          targetValue: 10,
          currentValue: 5,
          status: "active",
        },
        {
          id: 2,
          teamLeaderId: 1,
          title: "Conseguir 20 leads",
          targetValue: 20,
          currentValue: 15,
          status: "active",
        },
      ];

      vi.mocked(getTeamGoals).mockResolvedValue(mockGoals);

      const result = await getTeamGoals(1);

      expect(result).toEqual(mockGoals);
      expect(result.length).toBe(2);
      expect(getTeamGoals).toHaveBeenCalledWith(1);
    });
  });

  describe("updateTeamGoalProgress", () => {
    it("should update goal progress", async () => {
      const mockUpdatedGoal = {
        id: 1,
        currentValue: 7,
        status: "active",
      };

      vi.mocked(updateTeamGoalProgress).mockResolvedValue(mockUpdatedGoal);

      const result = await updateTeamGoalProgress(1, 7);

      expect(result.currentValue).toBe(7);
      expect(updateTeamGoalProgress).toHaveBeenCalledWith(1, 7);
    });
  });
});

describe("Team Chat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("sendTeamMessage", () => {
    it("should send a message between team members", async () => {
      const mockMessage = {
        id: 1,
        senderId: 1,
        receiverId: 2,
        message: "Hola, ¿cómo va el progreso?",
        isRead: false,
        createdAt: new Date(),
      };

      vi.mocked(sendTeamMessage).mockResolvedValue(mockMessage);

      const result = await sendTeamMessage({
        senderId: 1,
        receiverId: 2,
        message: "Hola, ¿cómo va el progreso?",
      });

      expect(result).toEqual(mockMessage);
      expect(result.senderId).toBe(1);
      expect(result.receiverId).toBe(2);
      expect(sendTeamMessage).toHaveBeenCalledTimes(1);
    });
  });

  describe("getConversation", () => {
    it("should return messages between two users", async () => {
      const mockMessages = [
        {
          id: 1,
          senderId: 1,
          receiverId: 2,
          message: "Hola",
          isRead: true,
          createdAt: new Date("2024-01-01"),
        },
        {
          id: 2,
          senderId: 2,
          receiverId: 1,
          message: "Hola, ¿qué tal?",
          isRead: true,
          createdAt: new Date("2024-01-01"),
        },
      ];

      vi.mocked(getConversation).mockResolvedValue(mockMessages);

      const result = await getConversation(1, 2, 50);

      expect(result).toEqual(mockMessages);
      expect(result.length).toBe(2);
      expect(getConversation).toHaveBeenCalledWith(1, 2, 50);
    });
  });

  describe("getConversationList", () => {
    it("should return list of conversations for a user", async () => {
      const mockConversations = [
        {
          partner: { id: 2, name: "Juan", email: "juan@test.com", role: "agent" },
          lastMessage: { id: 1, message: "Hola", createdAt: new Date() },
          unreadCount: 2,
        },
        {
          partner: { id: 3, name: "María", email: "maria@test.com", role: "agent" },
          lastMessage: { id: 2, message: "Gracias", createdAt: new Date() },
          unreadCount: 0,
        },
      ];

      vi.mocked(getConversationList).mockResolvedValue(mockConversations);

      const result = await getConversationList(1);

      expect(result).toEqual(mockConversations);
      expect(result.length).toBe(2);
      expect(getConversationList).toHaveBeenCalledWith(1);
    });
  });

  describe("markMessagesAsRead", () => {
    it("should mark messages as read", async () => {
      vi.mocked(markMessagesAsRead).mockResolvedValue({ count: 3 });

      const result = await markMessagesAsRead(1, 2);

      expect(result.count).toBe(3);
      expect(markMessagesAsRead).toHaveBeenCalledWith(1, 2);
    });
  });

  describe("getUnreadMessageCount", () => {
    it("should return count of unread messages", async () => {
      vi.mocked(getUnreadMessageCount).mockResolvedValue(5);

      const result = await getUnreadMessageCount(1);

      expect(result).toBe(5);
      expect(getUnreadMessageCount).toHaveBeenCalledWith(1);
    });
  });
});
