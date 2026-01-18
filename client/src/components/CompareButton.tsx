import { Scale, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useComparison } from "@/contexts/ComparisonContext";
import { cn } from "@/lib/utils";

interface CompareButtonProps {
  propertyId: number;
  variant?: "icon" | "full";
  className?: string;
}

export function CompareButton({ propertyId, variant = "icon", className }: CompareButtonProps) {
  const { addToComparison, removeFromComparison, isInComparison, canAddMore } = useComparison();
  
  const isSelected = isInComparison(propertyId);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isSelected) {
      removeFromComparison(propertyId);
    } else {
      addToComparison(propertyId);
    }
  };

  if (variant === "full") {
    return (
      <Button
        variant={isSelected ? "default" : "outline"}
        size="sm"
        onClick={handleClick}
        disabled={!isSelected && !canAddMore}
        className={cn("gap-2", className)}
      >
        {isSelected ? (
          <>
            <Check className="h-4 w-4" />
            En comparación
          </>
        ) : (
          <>
            <Scale className="h-4 w-4" />
            Comparar
          </>
        )}
      </Button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={isSelected ? "default" : "outline"}
          size="icon"
          onClick={handleClick}
          disabled={!isSelected && !canAddMore}
          className={cn(
            "h-8 w-8",
            isSelected && "bg-primary text-primary-foreground",
            className
          )}
        >
          {isSelected ? (
            <Check className="h-4 w-4" />
          ) : (
            <Scale className="h-4 w-4" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {isSelected ? "Quitar de comparación" : canAddMore ? "Agregar a comparación" : "Máximo 4 propiedades"}
      </TooltipContent>
    </Tooltip>
  );
}
