import { useState, useEffect, useCallback } from "react";

const LOCAL_FAVORITES_KEY = "botta_local_favorites";

export interface LocalFavorite {
  propertyId: number;
  addedAt: number; // timestamp
}

export function useLocalFavorites() {
  const [localFavorites, setLocalFavorites] = useState<LocalFavorite[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_FAVORITES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as LocalFavorite[];
        setLocalFavorites(parsed);
      }
    } catch (error) {
      console.error("Error loading local favorites:", error);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever favorites change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(localFavorites));
      } catch (error) {
        console.error("Error saving local favorites:", error);
      }
    }
  }, [localFavorites, isLoaded]);

  const addLocalFavorite = useCallback((propertyId: number) => {
    setLocalFavorites((prev) => {
      // Check if already exists
      if (prev.some((f) => f.propertyId === propertyId)) {
        return prev;
      }
      return [...prev, { propertyId, addedAt: Date.now() }];
    });
  }, []);

  const removeLocalFavorite = useCallback((propertyId: number) => {
    setLocalFavorites((prev) => prev.filter((f) => f.propertyId !== propertyId));
  }, []);

  const toggleLocalFavorite = useCallback((propertyId: number) => {
    setLocalFavorites((prev) => {
      const exists = prev.some((f) => f.propertyId === propertyId);
      if (exists) {
        return prev.filter((f) => f.propertyId !== propertyId);
      }
      return [...prev, { propertyId, addedAt: Date.now() }];
    });
  }, []);

  const isLocalFavorite = useCallback(
    (propertyId: number) => {
      return localFavorites.some((f) => f.propertyId === propertyId);
    },
    [localFavorites]
  );

  const getLocalFavoriteIds = useCallback(() => {
    return localFavorites.map((f) => f.propertyId);
  }, [localFavorites]);

  const clearLocalFavorites = useCallback(() => {
    setLocalFavorites([]);
    localStorage.removeItem(LOCAL_FAVORITES_KEY);
  }, []);

  const getLocalFavoritesCount = useCallback(() => {
    return localFavorites.length;
  }, [localFavorites]);

  return {
    localFavorites,
    isLoaded,
    addLocalFavorite,
    removeLocalFavorite,
    toggleLocalFavorite,
    isLocalFavorite,
    getLocalFavoriteIds,
    clearLocalFavorites,
    getLocalFavoritesCount,
  };
}
