import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { PropertyCard } from "./PropertyCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, Loader2, Search, LogIn } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";
import { cn } from "@/lib/utils";

interface FavoriteListProps {
  /** Número máximo de propiedades a mostrar (opcional) */
  limit?: number;
  /** Mostrar botón de favoritos en cada tarjeta */
  showFavoriteButton?: boolean;
  /** Mostrar botón de editar en cada tarjeta */
  showEditButton?: boolean;
  /** Mostrar botón de eliminar en cada tarjeta */
  showDeleteButton?: boolean;
  /** Diseño de la grilla: 2, 3 o 4 columnas en desktop */
  columns?: 2 | 3 | 4;
  /** Mostrar enlace "Ver todos" cuando hay más favoritos que el límite */
  showViewAll?: boolean;
  /** Título personalizado para la sección */
  title?: string;
  /** Mostrar título de la sección */
  showTitle?: boolean;
  /** Clase CSS adicional para el contenedor */
  className?: string;
  /** Estado vacío personalizado */
  emptyState?: React.ReactNode;
  /** Estado de carga personalizado */
  loadingState?: React.ReactNode;
  /** Estado de no autenticado personalizado */
  unauthenticatedState?: React.ReactNode;
}

export function FavoriteList({
  limit,
  showFavoriteButton = true,
  showEditButton = false,
  showDeleteButton = false,
  columns = 3,
  showViewAll = true,
  title = "Mis Favoritos",
  showTitle = true,
  className,
  emptyState,
  loadingState,
  unauthenticatedState,
}: FavoriteListProps) {
  const { isAuthenticated } = useAuth();

  const { data: favorites = [], isLoading, error } = trpc.favorites.getProperties.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  // Aplicar límite si está definido
  const displayedFavorites = limit ? favorites.slice(0, limit) : favorites;
  const hasMore = limit ? favorites.length > limit : false;

  // Determinar clases de grilla según columnas
  const gridClasses = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  };

  // Estado: Usuario no autenticado
  if (!isAuthenticated) {
    if (unauthenticatedState) {
      return <>{unauthenticatedState}</>;
    }

    return (
      <div className={cn("text-center py-12", className)}>
        <div className="max-w-md mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <LogIn className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Inicia sesión para ver tus favoritos</h3>
          <p className="text-muted-foreground mb-6">
            Guarda las propiedades que te interesan y accede a ellas desde cualquier dispositivo.
          </p>
          <a href={getLoginUrl()}>
            <Button className="gap-2">
              <LogIn className="h-4 w-4" />
              Iniciar sesión
            </Button>
          </a>
        </div>
      </div>
    );
  }

  // Estado: Cargando
  if (isLoading) {
    if (loadingState) {
      return <>{loadingState}</>;
    }

    return (
      <div className={cn(className)}>
        {showTitle && (
          <div className="flex items-center justify-between mb-6">
            <Skeleton className="h-8 w-48" />
          </div>
        )}
        <div className={cn("grid gap-6", gridClasses[columns])}>
          {[...Array(limit || 3)].map((_, i) => (
            <div key={i} className="rounded-xl overflow-hidden">
              <Skeleton className="aspect-[4/3] w-full" />
              <div className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Estado: Error
  if (error) {
    return (
      <div className={cn("text-center py-12", className)}>
        <div className="max-w-md mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
            <Heart className="h-8 w-8 text-red-500" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Error al cargar favoritos</h3>
          <p className="text-muted-foreground mb-4">
            No pudimos cargar tus propiedades favoritas. Por favor, intenta de nuevo.
          </p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  // Estado: Sin favoritos
  if (favorites.length === 0) {
    if (emptyState) {
      return <>{emptyState}</>;
    }

    return (
      <div className={cn("text-center py-12", className)}>
        <div className="max-w-md mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <Heart className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No tienes propiedades favoritas</h3>
          <p className="text-muted-foreground mb-6">
            Explora nuestras propiedades y guarda las que más te gusten haciendo clic en el corazón.
          </p>
          <Link href="/properties">
            <Button className="gap-2">
              <Search className="h-4 w-4" />
              Explorar propiedades
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Estado: Con favoritos
  return (
    <div className={cn(className)}>
      {showTitle && (
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Heart className="h-6 w-6 text-red-500 fill-red-500" />
            {title}
            <span className="text-muted-foreground font-normal text-lg">
              ({favorites.length})
            </span>
          </h2>
          {showViewAll && hasMore && (
            <Link href="/favorites">
              <Button variant="outline" size="sm">
                Ver todos ({favorites.length})
              </Button>
            </Link>
          )}
        </div>
      )}

      <div className={cn("grid gap-6", gridClasses[columns])}>
        {displayedFavorites.map((property: any) => (
          <PropertyCard
            key={property.id}
            property={property}
            showFavorite={showFavoriteButton}
            showEdit={showEditButton}
            showDelete={showDeleteButton}
          />
        ))}
      </div>

      {showViewAll && hasMore && !showTitle && (
        <div className="text-center mt-8">
          <Link href="/favorites">
            <Button variant="outline">
              Ver todos los favoritos ({favorites.length})
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

/**
 * Componente compacto para mostrar un resumen de favoritos
 * Útil para sidebars o widgets
 */
export function FavoriteListCompact({
  limit = 3,
  className,
}: {
  limit?: number;
  className?: string;
}) {
  const { isAuthenticated } = useAuth();

  const { data: favorites = [], isLoading } = trpc.favorites.getProperties.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (!isAuthenticated || isLoading || favorites.length === 0) {
    return null;
  }

  const displayedFavorites = favorites.slice(0, limit);

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <Heart className="h-4 w-4 text-red-500 fill-red-500" />
          Favoritos
        </h3>
        <Link href="/favorites">
          <Button variant="ghost" size="sm" className="text-xs">
            Ver todos
          </Button>
        </Link>
      </div>

      <div className="space-y-2">
        {displayedFavorites.map((property: any) => (
          <Link key={property.id} href={`/properties/${property.id}`}>
            <div className="flex gap-3 p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer">
              <img
                src={property.images?.[0] || "/placeholder-property.jpg"}
                alt={property.title}
                className="w-16 h-12 object-cover rounded"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium line-clamp-1">{property.title}</p>
                <p className="text-xs text-muted-foreground">
                  {property.currency} {property.price?.toLocaleString()}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {favorites.length > limit && (
        <Link href="/favorites">
          <Button variant="outline" size="sm" className="w-full">
            +{favorites.length - limit} más
          </Button>
        </Link>
      )}
    </div>
  );
}
