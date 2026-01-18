import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { toast } from "sonner";

interface ComparisonContextType {
  selectedIds: number[];
  addToComparison: (id: number) => void;
  removeFromComparison: (id: number) => void;
  clearComparison: () => void;
  isInComparison: (id: number) => boolean;
  canAddMore: boolean;
  maxItems: number;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(undefined);

const MAX_COMPARISON_ITEMS = 4;

export function ComparisonProvider({ children }: { children: ReactNode }) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const addToComparison = useCallback((id: number) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev;
      }
      if (prev.length >= MAX_COMPARISON_ITEMS) {
        toast.error(`Máximo ${MAX_COMPARISON_ITEMS} propiedades para comparar`);
        return prev;
      }
      toast.success("Propiedad agregada a comparación");
      return [...prev, id];
    });
  }, []);

  const removeFromComparison = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const newIds = prev.filter((i) => i !== id);
      if (newIds.length < prev.length) {
        toast.info("Propiedad removida de comparación");
      }
      return newIds;
    });
  }, []);

  const clearComparison = useCallback(() => {
    setSelectedIds([]);
    toast.info("Comparación limpiada");
  }, []);

  const isInComparison = useCallback(
    (id: number) => selectedIds.includes(id),
    [selectedIds]
  );

  const canAddMore = selectedIds.length < MAX_COMPARISON_ITEMS;

  return (
    <ComparisonContext.Provider
      value={{
        selectedIds,
        addToComparison,
        removeFromComparison,
        clearComparison,
        isInComparison,
        canAddMore,
        maxItems: MAX_COMPARISON_ITEMS,
      }}
    >
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison() {
  const context = useContext(ComparisonContext);
  if (context === undefined) {
    throw new Error("useComparison must be used within a ComparisonProvider");
  }
  return context;
}
