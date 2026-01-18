import { Scale, X, ArrowRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useComparison } from "@/contexts/ComparisonContext";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

export function ComparisonBar() {
  const { selectedIds, removeFromComparison, clearComparison, maxItems } = useComparison();

  if (selectedIds.length === 0) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50"
      >
        <div className="bg-background border shadow-lg rounded-full px-4 py-2 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            <span className="font-medium text-sm">
              Comparar
            </span>
            <Badge variant="secondary" className="rounded-full">
              {selectedIds.length}/{maxItems}
            </Badge>
          </div>

          <div className="h-6 w-px bg-border" />

          <div className="flex items-center gap-1">
            {selectedIds.map((id) => (
              <Button
                key={id}
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => removeFromComparison(id)}
              >
                #{id}
                <X className="h-3 w-3 ml-1" />
              </Button>
            ))}
          </div>

          <div className="h-6 w-px bg-border" />

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearComparison}
              className="h-8 px-2"
            >
              <Trash2 className="h-4 w-4" />
            </Button>

            <Link href={`/compare?ids=${selectedIds.join(",")}`}>
              <Button
                size="sm"
                className="h-8 gap-1"
                disabled={selectedIds.length < 2}
              >
                Comparar
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
