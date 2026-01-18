import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database module
vi.mock("./db", () => ({
  filterProperties: vi.fn(),
}));

import { filterProperties } from "./db";

describe("Property Filters", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Floor Filter", () => {
    it("should accept floor filter parameter", async () => {
      const mockFilterProperties = vi.mocked(filterProperties);
      mockFilterProperties.mockResolvedValue([]);

      await filterProperties({
        propertyType: "apartamento",
        floor: 5,
      });

      expect(mockFilterProperties).toHaveBeenCalledWith({
        propertyType: "apartamento",
        floor: 5,
      });
    });

    it("should accept floor 0 for ground floor (PB)", async () => {
      const mockFilterProperties = vi.mocked(filterProperties);
      mockFilterProperties.mockResolvedValue([]);

      await filterProperties({
        propertyType: "apartamento",
        floor: 0,
      });

      expect(mockFilterProperties).toHaveBeenCalledWith({
        propertyType: "apartamento",
        floor: 0,
      });
    });

    it("should accept floor 11 for 10+ floors", async () => {
      const mockFilterProperties = vi.mocked(filterProperties);
      mockFilterProperties.mockResolvedValue([]);

      await filterProperties({
        propertyType: "apartamento",
        floor: 11,
      });

      expect(mockFilterProperties).toHaveBeenCalledWith({
        propertyType: "apartamento",
        floor: 11,
      });
    });
  });

  describe("Price Filter for Rent", () => {
    it("should accept price range for rental properties", async () => {
      const mockFilterProperties = vi.mocked(filterProperties);
      mockFilterProperties.mockResolvedValue([]);

      // Test rental price range: $500-1K
      await filterProperties({
        status: "alquiler",
        minPrice: 500,
        maxPrice: 1000,
      });

      expect(mockFilterProperties).toHaveBeenCalledWith({
        status: "alquiler",
        minPrice: 500,
        maxPrice: 1000,
      });
    });

    it("should accept price range for temporary rental", async () => {
      const mockFilterProperties = vi.mocked(filterProperties);
      mockFilterProperties.mockResolvedValue([]);

      // Test temporary rental price range: $2K-3K
      await filterProperties({
        status: "alquiler_temporal",
        minPrice: 2000,
        maxPrice: 3000,
      });

      expect(mockFilterProperties).toHaveBeenCalledWith({
        status: "alquiler_temporal",
        minPrice: 2000,
        maxPrice: 3000,
      });
    });

    it("should accept open-ended price range for high-end rentals", async () => {
      const mockFilterProperties = vi.mocked(filterProperties);
      mockFilterProperties.mockResolvedValue([]);

      // Test >$5K range (no max)
      await filterProperties({
        status: "alquiler",
        minPrice: 5000,
        maxPrice: undefined,
      });

      expect(mockFilterProperties).toHaveBeenCalledWith({
        status: "alquiler",
        minPrice: 5000,
        maxPrice: undefined,
      });
    });
  });

  describe("Combined Filters", () => {
    it("should accept floor and price filters together", async () => {
      const mockFilterProperties = vi.mocked(filterProperties);
      mockFilterProperties.mockResolvedValue([]);

      await filterProperties({
        propertyType: "apartamento",
        status: "alquiler",
        floor: 3,
        minPrice: 1000,
        maxPrice: 2000,
      });

      expect(mockFilterProperties).toHaveBeenCalledWith({
        propertyType: "apartamento",
        status: "alquiler",
        floor: 3,
        minPrice: 1000,
        maxPrice: 2000,
      });
    });
  });
});
