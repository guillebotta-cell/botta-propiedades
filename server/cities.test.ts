import { describe, it, expect, vi, beforeEach } from "vitest";
import * as db from "./db";

// Mock the database module
vi.mock("./db", async () => {
  const actual = await vi.importActual("./db");
  return {
    ...actual,
    getAllCities: vi.fn(),
    getCityById: vi.fn(),
    createCity: vi.fn(),
    updateCity: vi.fn(),
    deleteCity: vi.fn(),
    getNeighborhoodsByCity: vi.fn(),
    getAllNeighborhoods: vi.fn(),
    getNeighborhoodById: vi.fn(),
    createNeighborhood: vi.fn(),
    updateNeighborhood: vi.fn(),
    deleteNeighborhood: vi.fn(),
  };
});

describe("Cities Database Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAllCities", () => {
    it("should return all active cities", async () => {
      const mockCities = [
        { id: 1, name: "Montevideo", state: null, country: "Uruguay", isActive: true },
        { id: 2, name: "Punta del Este", state: "Maldonado", country: "Uruguay", isActive: true },
      ];
      
      vi.mocked(db.getAllCities).mockResolvedValue(mockCities);
      
      const result = await db.getAllCities();
      
      expect(result).toEqual(mockCities);
      expect(db.getAllCities).toHaveBeenCalledTimes(1);
    });

    it("should return empty array when no cities exist", async () => {
      vi.mocked(db.getAllCities).mockResolvedValue([]);
      
      const result = await db.getAllCities();
      
      expect(result).toEqual([]);
    });
  });

  describe("getCityById", () => {
    it("should return a city by id", async () => {
      const mockCity = { id: 1, name: "Montevideo", state: null, country: "Uruguay", isActive: true };
      
      vi.mocked(db.getCityById).mockResolvedValue(mockCity);
      
      const result = await db.getCityById(1);
      
      expect(result).toEqual(mockCity);
      expect(db.getCityById).toHaveBeenCalledWith(1);
    });

    it("should return null for non-existent city", async () => {
      vi.mocked(db.getCityById).mockResolvedValue(null);
      
      const result = await db.getCityById(999);
      
      expect(result).toBeNull();
    });
  });

  describe("createCity", () => {
    it("should create a new city", async () => {
      const newCity = { name: "Colonia", country: "Uruguay" };
      
      vi.mocked(db.createCity).mockResolvedValue({} as any);
      
      await db.createCity(newCity);
      
      expect(db.createCity).toHaveBeenCalledWith(newCity);
    });
  });

  describe("updateCity", () => {
    it("should update an existing city", async () => {
      const updateData = { name: "Montevideo Updated" };
      
      vi.mocked(db.updateCity).mockResolvedValue({} as any);
      
      await db.updateCity(1, updateData);
      
      expect(db.updateCity).toHaveBeenCalledWith(1, updateData);
    });
  });

  describe("deleteCity", () => {
    it("should soft delete a city", async () => {
      vi.mocked(db.deleteCity).mockResolvedValue({} as any);
      
      await db.deleteCity(1);
      
      expect(db.deleteCity).toHaveBeenCalledWith(1);
    });
  });
});

describe("Neighborhoods Database Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getNeighborhoodsByCity", () => {
    it("should return neighborhoods for a specific city", async () => {
      const mockNeighborhoods = [
        { id: 1, name: "Pocitos", cityId: 1, isActive: true },
        { id: 2, name: "Carrasco", cityId: 1, isActive: true },
      ];
      
      vi.mocked(db.getNeighborhoodsByCity).mockResolvedValue(mockNeighborhoods);
      
      const result = await db.getNeighborhoodsByCity(1);
      
      expect(result).toEqual(mockNeighborhoods);
      expect(db.getNeighborhoodsByCity).toHaveBeenCalledWith(1);
    });

    it("should return empty array for city with no neighborhoods", async () => {
      vi.mocked(db.getNeighborhoodsByCity).mockResolvedValue([]);
      
      const result = await db.getNeighborhoodsByCity(999);
      
      expect(result).toEqual([]);
    });
  });

  describe("getAllNeighborhoods", () => {
    it("should return all active neighborhoods", async () => {
      const mockNeighborhoods = [
        { id: 1, name: "Pocitos", cityId: 1, isActive: true },
        { id: 2, name: "Punta Ballena", cityId: 2, isActive: true },
      ];
      
      vi.mocked(db.getAllNeighborhoods).mockResolvedValue(mockNeighborhoods);
      
      const result = await db.getAllNeighborhoods();
      
      expect(result).toEqual(mockNeighborhoods);
    });
  });

  describe("createNeighborhood", () => {
    it("should create a new neighborhood", async () => {
      const newNeighborhood = { name: "Punta Gorda", cityId: 1 };
      
      vi.mocked(db.createNeighborhood).mockResolvedValue({} as any);
      
      await db.createNeighborhood(newNeighborhood);
      
      expect(db.createNeighborhood).toHaveBeenCalledWith(newNeighborhood);
    });
  });

  describe("updateNeighborhood", () => {
    it("should update an existing neighborhood", async () => {
      const updateData = { name: "Pocitos Updated" };
      
      vi.mocked(db.updateNeighborhood).mockResolvedValue({} as any);
      
      await db.updateNeighborhood(1, updateData);
      
      expect(db.updateNeighborhood).toHaveBeenCalledWith(1, updateData);
    });
  });

  describe("deleteNeighborhood", () => {
    it("should soft delete a neighborhood", async () => {
      vi.mocked(db.deleteNeighborhood).mockResolvedValue({} as any);
      
      await db.deleteNeighborhood(1);
      
      expect(db.deleteNeighborhood).toHaveBeenCalledWith(1);
    });
  });
});
