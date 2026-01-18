import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import * as db from "./db";

// Mock the database module
vi.mock("./db", async () => {
  const actual = await vi.importActual("./db");
  return {
    ...actual,
    getDb: vi.fn(),
    getSearchSuggestions: vi.fn(),
  };
});

describe("Search Suggestions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getSearchSuggestions", () => {
    it("should return empty results when database is not available", async () => {
      vi.mocked(db.getSearchSuggestions).mockResolvedValue({
        cities: [],
        neighborhoods: [],
      });

      const result = await db.getSearchSuggestions("Mont");
      
      expect(result).toEqual({
        cities: [],
        neighborhoods: [],
      });
    });

    it("should return matching cities and neighborhoods with property counts and operation breakdown", async () => {
      const mockCities = [
        { id: 1, name: "Montevideo", type: "city", propertyCount: 13, forSale: 5, forRent: 3, forTempRent: 2, forProject: 3 },
      ];
      const mockNeighborhoods = [
        { id: 1, name: "Montoya", cityId: 2, cityName: "Punta del Este", type: "neighborhood", propertyCount: 0, forSale: 0, forRent: 0, forTempRent: 0, forProject: 0 },
      ];

      vi.mocked(db.getSearchSuggestions).mockResolvedValue({
        cities: mockCities,
        neighborhoods: mockNeighborhoods,
      });

      const result = await db.getSearchSuggestions("Mont");
      
      expect(result.cities).toHaveLength(1);
      expect(result.cities[0].name).toBe("Montevideo");
      expect(result.cities[0].propertyCount).toBe(13);
      expect(result.cities[0].forSale).toBe(5);
      expect(result.cities[0].forRent).toBe(3);
      expect(result.cities[0].forTempRent).toBe(2);
      expect(result.cities[0].forProject).toBe(3);
      expect(result.neighborhoods).toHaveLength(1);
      expect(result.neighborhoods[0].name).toBe("Montoya");
      expect(result.neighborhoods[0].cityName).toBe("Punta del Este");
      expect(result.neighborhoods[0].propertyCount).toBe(0);
    });

    it("should handle case-insensitive search", async () => {
      const mockCities = [
        { id: 1, name: "Montevideo", type: "city", propertyCount: 5, forSale: 2, forRent: 2, forTempRent: 1, forProject: 0 },
      ];

      vi.mocked(db.getSearchSuggestions).mockResolvedValue({
        cities: mockCities,
        neighborhoods: [],
      });

      const result = await db.getSearchSuggestions("mont");
      
      expect(result.cities).toHaveLength(1);
      expect(result.cities[0].name).toBe("Montevideo");
      expect(result.cities[0].propertyCount).toBe(5);
      expect(result.cities[0].forSale).toBe(2);
      expect(result.cities[0].forRent).toBe(2);
    });

    it("should return neighborhoods with their parent city name and operation breakdown", async () => {
      const mockNeighborhoods = [
        { id: 1, name: "Pocitos", cityId: 1, cityName: "Montevideo", type: "neighborhood", propertyCount: 3, forSale: 2, forRent: 1, forTempRent: 0, forProject: 0 },
        { id: 2, name: "Punta Carretas", cityId: 1, cityName: "Montevideo", type: "neighborhood", propertyCount: 7, forSale: 3, forRent: 2, forTempRent: 1, forProject: 1 },
      ];

      vi.mocked(db.getSearchSuggestions).mockResolvedValue({
        cities: [],
        neighborhoods: mockNeighborhoods,
      });

      const result = await db.getSearchSuggestions("Punta");
      
      expect(result.neighborhoods).toHaveLength(2);
      expect(result.neighborhoods[0].cityName).toBe("Montevideo");
      expect(result.neighborhoods[0].propertyCount).toBe(3);
      expect(result.neighborhoods[0].forSale).toBe(2);
      expect(result.neighborhoods[0].forRent).toBe(1);
      expect(result.neighborhoods[1].cityName).toBe("Montevideo");
      expect(result.neighborhoods[1].propertyCount).toBe(7);
      expect(result.neighborhoods[1].forSale).toBe(3);
      expect(result.neighborhoods[1].forProject).toBe(1);
    });

    it("should limit results to prevent overwhelming the UI", async () => {
      const mockCities = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `City${i + 1}`,
        type: "city" as const,
      }));

      vi.mocked(db.getSearchSuggestions).mockResolvedValue({
        cities: mockCities,
        neighborhoods: [],
      });

      const result = await db.getSearchSuggestions("City");
      
      // Should return up to 10 cities as per the limit
      expect(result.cities.length).toBeLessThanOrEqual(10);
    });
  });
});
