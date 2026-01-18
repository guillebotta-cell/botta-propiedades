import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Bed, Bath, Square, MapPin } from "lucide-react";

interface SimilarPropertiesProps {
  propertyId: number;
}

export function SimilarProperties({ propertyId }: SimilarPropertiesProps) {
  const { data: similarProperties, isLoading } = trpc.properties.getSimilar.useQuery(
    { propertyId, limit: 4 },
    { enabled: propertyId > 0 }
  );

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusLabel = (status: string) => {
    const statusConfig: Record<string, string> = {
      venta: "Venta",
      alquiler: "Alquiler",
      alquiler_temporal: "Alquiler Temporal",
      proyecto: "Proyecto",
      vendido: "Vendido",
      alquilado: "Alquilado",
    };
    return statusConfig[status] || status;
  };

  const getStatusClass = (status: string) => {
    const statusClasses: Record<string, string> = {
      venta: "status-venta",
      alquiler: "status-alquiler",
      alquiler_temporal: "status-alquiler-temporal",
      proyecto: "status-proyecto",
      vendido: "status-vendido",
      alquilado: "status-alquilado",
    };
    return statusClasses[status] || "status-venta";
  };

  if (isLoading) {
    return (
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Propiedades Similares</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-48 w-full" />
              <CardContent className="p-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!similarProperties || similarProperties.length === 0) {
    return null;
  }

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold mb-6">Propiedades Similares</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {similarProperties.map((property) => {
          const images = (property.images as string[]) || [];
          const mainImage = images[0] || "/placeholder-property.jpg";

          return (
            <Link key={property.id} href={`/properties/${property.id}`}>
              <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group h-full">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={mainImage}
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2">
                    <Badge variant="secondary" className={getStatusClass(property.status)}>
                      {getStatusLabel(property.status)}
                    </Badge>
                  </div>
                  {property.featured && (
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-amber-500 hover:bg-amber-600">
                        Destacado
                      </Badge>
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="mb-2">
                    <span className="text-lg font-bold text-primary">
                      {formatPrice(property.price, property.currency)}
                    </span>
                    {(property.status === "alquiler" || property.status === "alquiler_temporal") && (
                      <span className="text-sm text-muted-foreground">/mes</span>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                    {property.title}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                    <MapPin className="h-3 w-3" />
                    <span className="truncate">{property.city}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {property.bedrooms !== null && property.bedrooms > 0 && (
                      <div className="flex items-center gap-1">
                        <Bed className="h-3 w-3" />
                        <span>{property.bedrooms}</span>
                      </div>
                    )}
                    {property.bathrooms !== null && property.bathrooms > 0 && (
                      <div className="flex items-center gap-1">
                        <Bath className="h-3 w-3" />
                        <span>{property.bathrooms}</span>
                      </div>
                    )}
                    {property.area !== null && property.area > 0 && (
                      <div className="flex items-center gap-1">
                        <Square className="h-3 w-3" />
                        <span>{property.area} m²</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
