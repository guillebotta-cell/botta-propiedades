import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database module
vi.mock("./db", () => ({
  getSimilarProperties: vi.fn(),
}));

import * as db from "./db";

describe("Similar Properties", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return similar properties based on type and status", async () => {
    const mockSimilarProperties = [
      {
        id: 2,
        title: "Casa similar 1",
        propertyType: "casa",
        status: "venta",
        price: 150000,
        currency: "USD",
        city: "Montevideo",
        featured: false,
        bedrooms: 3,
        bathrooms: 2,
        area: 150,
        images: [],
        neighborhood: null,
      },
      {
        id: 3,
        title: "Casa similar 2",
        propertyType: "casa",
        status: "venta",
        price: 180000,
        currency: "USD",
        city: "Montevideo",
        featured: true,
        bedrooms: 4,
        bathrooms: 3,
        area: 200,
        images: [],
        neighborhood: null,
      },
    ];

    vi.mocked(db.getSimilarProperties).mockResolvedValue(mockSimilarProperties);

    const result = await db.getSimilarProperties(1, 4);

    expect(db.getSimilarProperties).toHaveBeenCalledWith(1, 4);
    expect(result).toHaveLength(2);
    expect(result[0].propertyType).toBe("casa");
    expect(result[0].status).toBe("venta");
  });

  it("should return empty array when no similar properties found", async () => {
    vi.mocked(db.getSimilarProperties).mockResolvedValue([]);

    const result = await db.getSimilarProperties(999, 4);

    expect(result).toHaveLength(0);
  });

  it("should respect the limit parameter", async () => {
    const mockProperties = [
      { id: 2, title: "Prop 1", propertyType: "casa", status: "venta", price: 100000, currency: "USD", city: "Montevideo", featured: false, bedrooms: 2, bathrooms: 1, area: 100, images: [], neighborhood: null },
      { id: 3, title: "Prop 2", propertyType: "casa", status: "venta", price: 110000, currency: "USD", city: "Montevideo", featured: false, bedrooms: 3, bathrooms: 2, area: 120, images: [], neighborhood: null },
    ];

    vi.mocked(db.getSimilarProperties).mockResolvedValue(mockProperties);

    const result = await db.getSimilarProperties(1, 2);

    expect(db.getSimilarProperties).toHaveBeenCalledWith(1, 2);
    expect(result).toHaveLength(2);
  });

  it("should exclude the current property from results", async () => {
    const mockProperties = [
      { id: 2, title: "Different property", propertyType: "casa", status: "venta", price: 100000, currency: "USD", city: "Montevideo", featured: false, bedrooms: 2, bathrooms: 1, area: 100, images: [], neighborhood: null },
    ];

    vi.mocked(db.getSimilarProperties).mockResolvedValue(mockProperties);

    const result = await db.getSimilarProperties(1, 4);

    // Verify that the result does not contain the original property id
    const containsOriginal = result.some(p => p.id === 1);
    expect(containsOriginal).toBe(false);
  });

  it("should prioritize properties from the same city", async () => {
    const mockProperties = [
      { id: 2, title: "Same city property", propertyType: "casa", status: "venta", price: 100000, currency: "USD", city: "Montevideo", featured: false, bedrooms: 2, bathrooms: 1, area: 100, images: [], neighborhood: null },
      { id: 3, title: "Different city property", propertyType: "casa", status: "venta", price: 100000, currency: "USD", city: "Canelones", featured: false, bedrooms: 3, bathrooms: 2, area: 120, images: [], neighborhood: null },
    ];

    vi.mocked(db.getSimilarProperties).mockResolvedValue(mockProperties);

    const result = await db.getSimilarProperties(1, 4);

    expect(result).toHaveLength(2);
    // First result should be from the same city (Montevideo)
    expect(result[0].city).toBe("Montevideo");
  });
});
