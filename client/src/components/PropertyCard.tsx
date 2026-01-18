import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { FavoriteButton } from "./FavoriteButton";
import { WhatsAppButton } from "./WhatsAppButton";
import {
  Bed,
  Bath,
  Square,
  MapPin,
  Car,
  Eye,
  Pencil,
  Trash2,
  Loader2,
  Share2,
  Scale,
} from "lucide-react";
import { ShareButtons } from "./ShareButtons";
import { useAuth } from "@/_core/hooks/useAuth";
import { useComparison } from "@/contexts/ComparisonContext";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import type { Property } from "../../../drizzle/schema";

interface PropertyCardProps {
  property: Property;
  showFavorite?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  onDelete?: () => void;
  compact?: boolean; // Nueva prop para modo compacto en móvil
}

export function PropertyCard({ 
  property, 
  showFavorite = true, 
  showEdit = true,
  showDelete = true,
  onDelete,
  compact = false,
}: PropertyCardProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { addToComparison, removeFromComparison, isInComparison, canAddMore } = useComparison();
  const inComparison = isInComparison(property.id);
  const [isDeleting, setIsDeleting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const utils = trpc.useUtils();
  const deleteMutation = trpc.properties.delete.useMutation({
    onSuccess: () => {
      toast.success("Propiedad eliminada correctamente");
      utils.properties.getAll.invalidate();
      utils.properties.getById.invalidate({ id: property.id });
      setDialogOpen(false);
      onDelete?.();
    },
    onError: (error) => {
      toast.error(`Error al eliminar: ${error.message}`);
      setIsDeleting(false);
    },
  });

  const handleDelete = async () => {
    setIsDeleting(true);
    deleteMutation.mutate({ id: property.id });
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatPriceCompact = (price: number, currency: string) => {
    if (price >= 1000000) {
      return `${currency} ${(price / 1000000).toFixed(1)}M`;
    } else if (price >= 1000) {
      return `${currency} ${(price / 1000).toFixed(0)}K`;
    }
    return `${currency} ${price}`;
  };

  const getStatusBadge = (status: string, isCompact = false) => {
    const statusConfig: Record<string, { label: string; shortLabel: string; className: string }> = {
      venta: { label: "Venta", shortLabel: "Venta", className: "status-venta" },
      alquiler: { label: "Alquiler", shortLabel: "Alq.", className: "status-alquiler" },
      alquiler_temporal: { label: "Alquiler Temporal", shortLabel: "Temp.", className: "status-alquiler-temporal" },
      proyecto: { label: "Proyecto", shortLabel: "Proy.", className: "status-proyecto" },
      vendido: { label: "Vendido", shortLabel: "Vend.", className: "status-vendido" },
      alquilado: { label: "Alquilado", shortLabel: "Alq.", className: "status-alquilado" },
    };
    const config = statusConfig[status] || statusConfig.venta;
    return (
      <Badge variant="secondary" className={`${config.className} ${isCompact ? "text-xs px-1.5 py-0.5" : ""}`}>
        {isCompact ? config.shortLabel : config.label}
      </Badge>
    );
  };

  const getPropertyTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      casa: "Casa",
      apartamento: "Apartamento",
      terreno: "Terreno",
      comercial: "Comercial",
      oficina: "Oficina",
    };
    return types[type] || type;
  };

  const images = property.images as string[] | null;
  const mainImage = images?.[0] || "/placeholder-property.jpg";

  // Versión compacta para móvil (horizontal)
  if (compact) {
    return (
      <Card className="property-card overflow-hidden group">
        <div className="flex h-32">
          {/* Imagen compacta */}
          <div className="relative w-32 shrink-0 overflow-hidden">
            <Link href={`/properties/${property.id}`} className="block w-full h-full cursor-pointer">
              <img
                src={mainImage}
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop";
                }}
              />
            </Link>
            <div className="absolute top-1.5 left-1.5">
              {getStatusBadge(property.status, true)}
            </div>
            {showFavorite && (
              <div className="absolute top-1.5 right-1.5">
                <FavoriteButton propertyId={property.id} className="h-7 w-7" />
              </div>
            )}
          </div>

          {/* Contenido compacto */}
          <CardContent className="flex-1 p-2.5 flex flex-col justify-between min-w-0">
            <div className="space-y-1">
              {/* Precio */}
              <div className="flex items-baseline gap-1">
                <span className="text-base font-bold text-primary truncate">
                  {formatPriceCompact(property.price, property.currency)}
                </span>
                {(property.status === "alquiler" || property.status === "alquiler_temporal") && (
                  <span className="text-xs text-muted-foreground">/mes</span>
                )}
              </div>

              {/* Título */}
              <h3 className="font-medium text-sm line-clamp-1">{property.title}</h3>

              {/* Ubicación */}
              <div className="flex items-center gap-1 text-muted-foreground text-xs">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="line-clamp-1">{property.city}</span>
              </div>

              {/* Características */}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {property.bedrooms !== null && property.bedrooms > 0 && (
                  <div className="flex items-center gap-0.5">
                    <Bed className="h-3 w-3" />
                    <span>{property.bedrooms}</span>
                  </div>
                )}
                {property.bathrooms !== null && property.bathrooms > 0 && (
                  <div className="flex items-center gap-0.5">
                    <Bath className="h-3 w-3" />
                    <span>{property.bathrooms}</span>
                  </div>
                )}
                {property.area && (
                  <div className="flex items-center gap-0.5">
                    <Square className="h-3 w-3" />
                    <span>{property.area}m²</span>
                  </div>
                )}
              </div>
            </div>

            {/* Acciones compactas */}
            <div className="flex gap-1.5 mt-1">
              <Link href={`/properties/${property.id}`} className="flex-1">
                <Button variant="outline" size="sm" className="w-full h-7 text-xs">
                  Ver
                </Button>
              </Link>
              <WhatsAppButton
                propertyId={property.id}
                agentId={property.agentId}
                phoneNumber="59897300128"
                propertyTitle={property.title}
                propertyPrice={property.price}
                propertyLocation={property.neighborhood ? `${property.neighborhood}, ${property.city}` : property.city || undefined}
                propertyStatus={property.status}
                variant="icon"
                className="h-7 w-7"
              />
            </div>
          </CardContent>
        </div>
      </Card>
    );
  }

  // Versión estándar (vertical) - Optimizada para móvil
  return (
    <Card className="property-card overflow-hidden group">
      {/* Imagen con aspect ratio responsive */}
      <div className="relative aspect-[4/3] sm:aspect-property overflow-hidden">
        <Link href={`/properties/${property.id}`} className="block w-full h-full cursor-pointer">
          <img
            src={mainImage}
            alt={property.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop";
            }}
          />
        </Link>
        
        {/* Badges superiores izquierda */}
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex gap-1.5 sm:gap-2">
          {getStatusBadge(property.status)}
          {property.featured && (
            <Badge className="bg-amber-500 hover:bg-amber-600 text-xs sm:text-sm">
              <span className="hidden sm:inline">Destacado</span>
              <span className="sm:hidden">★</span>
            </Badge>
          )}
        </div>
        
        {/* Botones de admin en esquina superior derecha */}
        <div className="absolute top-2 sm:top-3 right-2 sm:right-3 flex gap-1 sm:gap-2">
          {showDelete && isAdmin && (
            <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <AlertDialogTrigger asChild>
                <Button
                  size="icon"
                  variant="secondary"
                  className="h-7 w-7 sm:h-8 sm:w-8 bg-background/90 backdrop-blur-sm hover:bg-destructive hover:text-destructive-foreground"
                  title="Eliminar propiedad"
                >
                  <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="max-w-[90vw] sm:max-w-lg">
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Eliminar propiedad?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción no se puede deshacer. Se eliminará permanentemente la propiedad 
                    <span className="font-semibold"> "{property.title}"</span> y todos sus datos asociados.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                  <AlertDialogCancel disabled={isDeleting} className="w-full sm:w-auto">Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="w-full sm:w-auto bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Eliminando...
                      </>
                    ) : (
                      <>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                      </>
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          {showEdit && isAdmin && (
            <Link href={`/admin?edit=${property.id}`}>
              <Button
                size="icon"
                variant="secondary"
                className="h-7 w-7 sm:h-8 sm:w-8 bg-background/90 backdrop-blur-sm hover:bg-background"
                title="Editar propiedad"
              >
                <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Button>
            </Link>
          )}
        </div>
        
        {/* Badge de tipo de propiedad */}
        <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3">
          <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm text-xs sm:text-sm">
            {getPropertyTypeLabel(property.propertyType)}
          </Badge>
        </div>
      </div>

      <CardContent className="p-3 sm:p-4">
        <div className="space-y-2 sm:space-y-3">
          {/* Botones de compartir - Debajo de la imagen */}
          <div className="flex items-center gap-1 sm:gap-2">
            {showFavorite && (
              <FavoriteButton propertyId={property.id} />
            )}
            <ShareButtons
              url={`${window.location.origin}/properties/${property.id}`}
              title={property.title}
              description={`${property.title} - ${formatPrice(property.price, property.currency)} en ${property.city}`}
              property={{
                id: property.id,
                title: property.title,
                price: property.price,
                currency: property.currency,
                status: property.status,
                propertyType: property.propertyType,
                city: property.city,
                address: property.address,
                bedrooms: property.bedrooms,
                bathrooms: property.bathrooms,
                area: property.area,
                images: property.images,
              }}
            />
            {/* Botón de comparar */}
            <Button
              size="icon"
              variant="secondary"
              className={`h-7 w-7 sm:h-8 sm:w-8 ${
                inComparison ? "text-primary ring-2 ring-primary" : ""
              }`}
              title={inComparison ? "Quitar de comparación" : "Agregar a comparación"}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (inComparison) {
                  removeFromComparison(property.id);
                } else if (canAddMore) {
                  addToComparison(property.id);
                }
              }}
              disabled={!inComparison && !canAddMore}
            >
              <Scale className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </div>

          {/* Precio - Más grande en móvil para legibilidad */}
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xl sm:text-2xl font-bold text-primary">
              {formatPrice(property.price, property.currency)}
            </span>
            {(property.status === "alquiler" || property.status === "alquiler_temporal") && (
              <span className="text-xs sm:text-sm text-muted-foreground shrink-0">/mes</span>
            )}
          </div>

          {/* Título */}
          <h3 className="font-semibold text-base sm:text-lg line-clamp-2 sm:line-clamp-1">{property.title}</h3>

          {/* Ubicación */}
          <div className="flex items-center gap-1 text-muted-foreground text-xs sm:text-sm">
            <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="line-clamp-1">
              {property.city}
              <span className="hidden sm:inline">, {property.address}</span>
            </span>
          </div>

          {/* Características - Layout responsive */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-muted-foreground">
            {property.bedrooms !== null && property.bedrooms > 0 && (
              <div className="flex items-center gap-1">
                <Bed className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>{property.bedrooms} <span className="hidden sm:inline">dorm.</span></span>
              </div>
            )}
            {property.bathrooms !== null && property.bathrooms > 0 && (
              <div className="flex items-center gap-1">
                <Bath className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>{property.bathrooms} <span className="hidden sm:inline">baño{property.bathrooms > 1 ? 's' : ''}</span></span>
              </div>
            )}
            {property.area && (
              <div className="flex items-center gap-1">
                <Square className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>{property.area} m²</span>
              </div>
            )}
            {property.parking !== null && property.parking > 0 && (
              <div className="flex items-center gap-1">
                <Car className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>{property.parking}</span>
              </div>
            )}
          </div>

          {/* Vistas - Solo en desktop */}
          {property.views !== null && property.views > 0 && (
            <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
              <Eye className="h-3 w-3" />
              <span>{property.views} vistas</span>
            </div>
          )}

          {/* Acciones - Botones más grandes en móvil para mejor touch */}
          <div className="flex gap-2 pt-1 sm:pt-2">
            <Link href={`/properties/${property.id}`} className="flex-1">
              <Button variant="outline" className="w-full h-9 sm:h-10 text-sm">
                Ver detalles
              </Button>
            </Link>
            <WhatsAppButton
              propertyId={property.id}
              agentId={property.agentId}
              phoneNumber="59897300128"
              propertyTitle={property.title}
              propertyPrice={property.price}
              propertyLocation={property.neighborhood ? `${property.neighborhood}, ${property.city}` : property.city || undefined}
              propertyStatus={property.status}
              variant="button"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
