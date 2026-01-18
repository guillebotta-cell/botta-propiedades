import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "botta_recently_viewed";
const MAX_ITEMS = 10;

export interface RecentlyViewedItem {
  id: number;
  title: string;
  price: number;
  currency: string;
  status: string;
  propertyType: string;
  city: string;
  neighborhood?: string;
  mainImage?: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  viewedAt: number;
}

export function useRecentlyViewed() {
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as RecentlyViewedItem[];
        setRecentlyViewed(parsed);
      }
    } catch (error) {
      console.error("Error loading recently viewed:", error);
    }
  }, []);

  // Save to localStorage whenever the list changes
  const saveToStorage = useCallback((items: RecentlyViewedItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Error saving recently viewed:", error);
    }
  }, []);

  // Add a property to the recently viewed list
  const addToRecentlyViewed = useCallback((property: Omit<RecentlyViewedItem, "viewedAt">) => {
    setRecentlyViewed((prev) => {
      // Remove if already exists
      const filtered = prev.filter((item) => item.id !== property.id);
      
      // Add to the beginning with current timestamp
      const newItem: RecentlyViewedItem = {
        ...property,
        viewedAt: Date.now(),
      };
      
      // Keep only the most recent MAX_ITEMS
      const updated = [newItem, ...filtered].slice(0, MAX_ITEMS);
      
      // Save to localStorage
      saveToStorage(updated);
      
      return updated;
    });
  }, [saveToStorage]);

  // Remove a property from the recently viewed list
  const removeFromRecentlyViewed = useCallback((propertyId: number) => {
    setRecentlyViewed((prev) => {
      const updated = prev.filter((item) => item.id !== propertyId);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  // Clear all recently viewed
  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    recentlyViewed,
    addToRecentlyViewed,
    removeFromRecentlyViewed,
    clearRecentlyViewed,
  };
}
