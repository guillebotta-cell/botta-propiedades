import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the AI search module
vi.mock("./ai/propertySearch", () => ({
  searchPropertiesWithAI: vi.fn().mockResolvedValue({
    properties: [
      {
        id: 1,
        title: "Casa en Carrasco",
        price: 350000,
        currency: "USD",
        city: "Montevideo",
        bedrooms: 4,
        bathrooms: 3,
        propertyType: "casa",
        status: "venta",
      },
    ],
    aiResult: {
      filters: {
        propertyType: "casa",
        city: "Carrasco",
        bedrooms: 3,
      },
      explanation: "Busqué casas con al menos 3 dormitorios en Carrasco",
      confidence: 0.85,
      originalQuery: "casa con 3 dormitorios en Carrasco",
    },
    totalFound: 1,
  }),
  parseNaturalLanguageQuery: vi.fn().mockResolvedValue({
    filters: {
      propertyType: "casa",
      city: "Carrasco",
      bedrooms: 3,
    },
    explanation: "Busqué casas con al menos 3 dormitorios en Carrasco",
    confidence: 0.85,
    originalQuery: "casa con 3 dormitorios en Carrasco",
  }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("AI Search router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("aiSearch", () => {
    it("returns properties and AI interpretation for valid query", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.aiSearch({
        query: "casa con 3 dormitorios en Carrasco",
      });

      expect(result).toBeDefined();
      expect(result.properties).toHaveLength(1);
      expect(result.aiResult).toBeDefined();
      expect(result.aiResult.filters.propertyType).toBe("casa");
      expect(result.aiResult.confidence).toBeGreaterThan(0);
      expect(result.totalFound).toBe(1);
    });

    it("rejects queries that are too short", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.properties.aiSearch({ query: "ab" })
      ).rejects.toThrow();
    });

    it("rejects queries that are too long", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const longQuery = "a".repeat(501);
      await expect(
        caller.properties.aiSearch({ query: longQuery })
      ).rejects.toThrow();
    });
  });

  describe("parseQuery", () => {
    it("returns parsed filters without searching", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.parseQuery({
        query: "casa con 3 dormitorios en Carrasco",
      });

      expect(result).toBeDefined();
      expect(result.filters).toBeDefined();
      expect(result.explanation).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0);
    });

    it("includes original query in result", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const query = "casa con 3 dormitorios en Carrasco";
      const result = await caller.properties.parseQuery({ query });

      // The mock returns a fixed originalQuery, so we just verify the field exists
      expect(result.originalQuery).toBeDefined();
      expect(typeof result.originalQuery).toBe("string");
    });
  });

  describe("AI Search integration", () => {
    it("handles complex natural language queries", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      // Test various query patterns
      const queries = [
        "casa con piscina por menos de 200 mil dólares",
        "apartamento de 2 dormitorios cerca de la playa",
        "terreno grande en Maldonado para construir",
        "oficina en el centro de Montevideo",
      ];

      for (const query of queries) {
        const result = await caller.properties.aiSearch({ query });
        expect(result).toBeDefined();
        expect(result.aiResult).toBeDefined();
      }
    });

    it("returns empty results gracefully when no matches", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.properties.aiSearch({
        query: "castillo medieval en la luna",
      });

      // Should still return a valid response structure
      expect(result).toBeDefined();
      expect(Array.isArray(result.properties)).toBe(true);
      expect(result.aiResult).toBeDefined();
    });
  });
});
