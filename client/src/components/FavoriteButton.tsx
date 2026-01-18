import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocalFavorites } from "@/hooks/useLocalFavorites";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface FavoriteButtonProps {
  propertyId: number;
  className?: string;
  variant?: "icon" | "button";
}

export function FavoriteButton({
  propertyId,
  className,
  variant = "icon",
}: FavoriteButtonProps) {
  const { isAuthenticated } = useAuth();
  const { isLocalFavorite, toggleLocalFavorite, isLoaded: localLoaded } = useLocalFavorites();
  const [isFavorite, setIsFavorite] = useState(false);

  // Query for authenticated users
  const { data: favoriteStatus, refetch } = trpc.favorites.isFavorite.useQuery(
    { propertyId },
    { enabled: isAuthenticated }
  );

  const addMutation = trpc.favorites.add.useMutation({
    onSuccess: () => {
      setIsFavorite(true);
      toast.success("Agregado a favoritos");
      refetch();
    },
    onError: () => {
      toast.error("Error al agregar a favoritos");
    },
  });

  const removeMutation = trpc.favorites.remove.useMutation({
    onSuccess: () => {
      setIsFavorite(false);
      toast.success("Eliminado de favoritos");
      refetch();
    },
    onError: () => {
      toast.error("Error al eliminar de favoritos");
    },
  });

  // Update favorite state based on auth status
  useEffect(() => {
    if (isAuthenticated) {
      // For authenticated users, use server state
      if (favoriteStatus !== undefined) {
        setIsFavorite(favoriteStatus);
      }
    } else if (localLoaded) {
      // For non-authenticated users, use localStorage
      setIsFavorite(isLocalFavorite(propertyId));
    }
  }, [favoriteStatus, isAuthenticated, localLoaded, isLocalFavorite, propertyId]);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAuthenticated) {
      // Authenticated user - use server
      if (isFavorite) {
        removeMutation.mutate({ propertyId });
      } else {
        addMutation.mutate({ propertyId });
      }
    } else {
      // Non-authenticated user - use localStorage
      toggleLocalFavorite(propertyId);
      const newState = !isFavorite;
      setIsFavorite(newState);
      
      if (newState) {
        toast.success("Agregado a favoritos", {
          description: "Inicia sesión para sincronizar tus favoritos en todos tus dispositivos",
          action: {
            label: "Iniciar sesión",
            onClick: () => {
              window.location.href = "/login";
            },
          },
        });
      } else {
        toast.success("Eliminado de favoritos");
      }
    }
  };

  const isLoading = addMutation.isPending || removeMutation.isPending;

  if (variant === "button") {
    return (
      <Button
        variant={isFavorite ? "default" : "outline"}
        size="sm"
        onClick={handleToggle}
        disabled={isLoading}
        className={cn("gap-2", className)}
      >
        <Heart
          className={cn("h-4 w-4", isFavorite && "fill-current")}
        />
        {isFavorite ? "Guardado" : "Guardar"}
      </Button>
    );
  }

  return (
    <Button
      variant="secondary"
      size="icon"
      onClick={handleToggle}
      disabled={isLoading}
      className={cn(
        "h-9 w-9 rounded-full bg-background/90 backdrop-blur-sm hover:bg-background",
        isFavorite && "text-red-500",
        className
      )}
    >
      <Heart
        className={cn("h-5 w-5", isFavorite && "fill-current")}
      />
    </Button>
  );
}
