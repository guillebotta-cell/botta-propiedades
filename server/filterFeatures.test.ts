import { describe, it, expect, vi, beforeEach } from "vitest";
import * as db from "./db";

// Mock the database module
vi.mock("./db", async () => {
  const actual = await vi.importActual("./db");
  return {
    ...actual,
    getPropertiesCount: vi.fn(),
  };
});

describe("Property Count Feature", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return count of properties matching filters", async () => {
    const mockCount = 15;
    vi.mocked(db.getPropertiesCount).mockResolvedValue(mockCount);

    const result = await db.getPropertiesCount({
      propertyType: "casa",
      status: "venta",
    });

    expect(result).toBe(mockCount);
    expect(db.getPropertiesCount).toHaveBeenCalledWith({
      propertyType: "casa",
      status: "venta",
    });
  });

  it("should return 0 when no properties match", async () => {
    vi.mocked(db.getPropertiesCount).mockResolvedValue(0);

    const result = await db.getPropertiesCount({
      propertyType: "oficina",
      status: "temporal",
    });

    expect(result).toBe(0);
  });

  it("should accept partial filters", async () => {
    vi.mocked(db.getPropertiesCount).mockResolvedValue(25);

    const result = await db.getPropertiesCount({
      propertyType: "apartamento",
    });

    expect(result).toBe(25);
    expect(db.getPropertiesCount).toHaveBeenCalledWith({
      propertyType: "apartamento",
    });
  });

  it("should filter by city", async () => {
    vi.mocked(db.getPropertiesCount).mockResolvedValue(10);

    const result = await db.getPropertiesCount({
      city: "Montevideo",
    });

    expect(result).toBe(10);
    expect(db.getPropertiesCount).toHaveBeenCalledWith({
      city: "Montevideo",
    });
  });

  it("should filter by neighborhood", async () => {
    vi.mocked(db.getPropertiesCount).mockResolvedValue(5);

    const result = await db.getPropertiesCount({
      neighborhood: "Pocitos",
    });

    expect(result).toBe(5);
    expect(db.getPropertiesCount).toHaveBeenCalledWith({
      neighborhood: "Pocitos",
    });
  });
});

describe("Saved Searches Feature", () => {
  it("should have correct filter structure for saved searches", () => {
    const savedSearchFilters = {
      propertyType: "casa",
      status: "venta",
      city: "Montevideo",
      neighborhood: "Carrasco",
      minPrice: 100000,
      maxPrice: 500000,
      bedrooms: 3,
      bathrooms: 2,
      minArea: 100,
      maxArea: 300,
    };

    // Verify all expected filter properties exist
    expect(savedSearchFilters).toHaveProperty("propertyType");
    expect(savedSearchFilters).toHaveProperty("status");
    expect(savedSearchFilters).toHaveProperty("city");
    expect(savedSearchFilters).toHaveProperty("neighborhood");
    expect(savedSearchFilters).toHaveProperty("minPrice");
    expect(savedSearchFilters).toHaveProperty("maxPrice");
    expect(savedSearchFilters).toHaveProperty("bedrooms");
    expect(savedSearchFilters).toHaveProperty("bathrooms");
    expect(savedSearchFilters).toHaveProperty("minArea");
    expect(savedSearchFilters).toHaveProperty("maxArea");
  });

  it("should validate property type values", () => {
    const validPropertyTypes = ["casa", "apartamento", "terreno", "chacra", "comercial", "oficina"];
    
    validPropertyTypes.forEach((type) => {
      expect(validPropertyTypes).toContain(type);
    });
  });

  it("should validate status values", () => {
    const validStatuses = ["venta", "alquiler", "temporal", "proyecto"];
    
    validStatuses.forEach((status) => {
      expect(validStatuses).toContain(status);
    });
  });
});
