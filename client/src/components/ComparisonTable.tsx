import { X, Bed, Bath, Maximize, MapPin, Calendar, Tag, Home, Check, Minus, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";

interface Property {
  id: number;
  title: string;
  description?: string | null;
  price: number;
  currency: string;
  propertyType: string;
  status: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  area?: number | null;
  address: string;
  city: string;
  neighborhood?: string | null;
  images?: string | string[] | null;
  featured?: boolean | null;
  yearBuilt?: number | null;
  parkingSpaces?: number | null;
  hasPool?: boolean | null;
  hasGarden?: boolean | null;
  hasGarage?: boolean | null;
  hasSecurity?: boolean | null;
  createdAt?: Date;
}

interface ComparisonTableProps {
  properties: Property[];
  onRemove: (id: number) => void;
}

export function ComparisonTable({ properties, onRemove }: ComparisonTableProps) {
  if (properties.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          Selecciona propiedades para comparar
        </p>
      </div>
    );
  }

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: currency === "USD" ? "USD" : "UYU",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getFirstImage = (images: string | string[] | null | undefined) => {
    if (!images) return "/placeholder-property.jpg";
    if (Array.isArray(images)) {
      return images.length > 0 ? images[0] : "/placeholder-property.jpg";
    }
    try {
      const parsed = JSON.parse(images);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed[0] : "/placeholder-property.jpg";
    } catch {
      return images || "/placeholder-property.jpg";
    }
  };

  // Find min/max values for highlighting
  const prices = properties.map(p => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  
  const areas = properties.map(p => p.area || 0).filter(a => a > 0);
  const maxArea = areas.length > 0 ? Math.max(...areas) : 0;
  
  const bedrooms = properties.map(p => p.bedrooms || 0);
  const maxBedrooms = Math.max(...bedrooms);

  const renderBooleanFeature = (value: boolean | null | undefined) => {
    if (value === true) {
      return <Check className="h-5 w-5 text-green-500 mx-auto" />;
    }
    return <Minus className="h-5 w-5 text-muted-foreground mx-auto" />;
  };

  const getHighlightClass = (value: number, min: number, max: number, isLowerBetter: boolean) => {
    if (properties.length < 2) return "";
    if (isLowerBetter) {
      if (value === min) return "bg-green-500/10 text-green-700 dark:text-green-300 font-semibold";
      if (value === max) return "bg-red-500/10 text-red-700 dark:text-red-300";
    } else {
      if (value === max) return "bg-green-500/10 text-green-700 dark:text-green-300 font-semibold";
      if (value === min) return "bg-amber-500/10 text-amber-700 dark:text-amber-300";
    }
    return "";
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        {/* Property Images & Headers */}
        <thead>
          <tr>
            <th className="p-4 text-left font-medium text-muted-foreground w-40 sticky left-0 bg-background z-10">
              Propiedad
            </th>
            {properties.map((property) => (
              <th key={property.id} className="p-2 min-w-[200px]">
                <Card className="overflow-hidden relative group">
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 z-10 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => onRemove(property.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <div className="aspect-[4/3] relative">
                    <img
                      src={getFirstImage(property.images)}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                    <Badge
                      className="absolute bottom-2 left-2"
                      variant={property.status === "venta" ? "default" : "secondary"}
                    >
                      {({
                        venta: "Venta",
                        alquiler: "Alquiler",
                        alquiler_temporal: "Alquiler Temporal",
                        proyecto: "Proyecto",
                        vendido: "Vendido",
                        alquilado: "Alquilado",
                      } as Record<string, string>)[property.status] || property.status}
                    </Badge>
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold text-sm line-clamp-1">{property.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {property.neighborhood ? `${property.neighborhood}, ` : ""}{property.city}
                    </p>
                    <Link href={`/properties/${property.id}`}>
                      <Button variant="link" size="sm" className="p-0 h-auto mt-1">
                        Ver detalle <ExternalLink className="h-3 w-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y">
          {/* Price */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-muted-foreground" />
                Precio
              </div>
            </td>
            {properties.map((property) => (
              <td
                key={property.id}
                className={`p-4 text-center ${getHighlightClass(property.price, minPrice, maxPrice, true)}`}
              >
                <span className="text-lg font-bold">
                  {formatPrice(property.price, property.currency)}
                </span>
              </td>
            ))}
          </tr>

          {/* Property Type */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              <div className="flex items-center gap-2">
                <Home className="h-4 w-4 text-muted-foreground" />
                Tipo
              </div>
            </td>
            {properties.map((property) => (
              <td key={property.id} className="p-4 text-center capitalize">
                {property.propertyType}
              </td>
            ))}
          </tr>

          {/* Bedrooms */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              <div className="flex items-center gap-2">
                <Bed className="h-4 w-4 text-muted-foreground" />
                Dormitorios
              </div>
            </td>
            {properties.map((property) => (
              <td
                key={property.id}
                className={`p-4 text-center ${property.bedrooms ? getHighlightClass(property.bedrooms, Math.min(...bedrooms), maxBedrooms, false) : ""}`}
              >
                {property.bedrooms || "-"}
              </td>
            ))}
          </tr>

          {/* Bathrooms */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              <div className="flex items-center gap-2">
                <Bath className="h-4 w-4 text-muted-foreground" />
                Baños
              </div>
            </td>
            {properties.map((property) => (
              <td key={property.id} className="p-4 text-center">
                {property.bathrooms || "-"}
              </td>
            ))}
          </tr>

          {/* Area */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              <div className="flex items-center gap-2">
                <Maximize className="h-4 w-4 text-muted-foreground" />
                Superficie
              </div>
            </td>
            {properties.map((property) => (
              <td
                key={property.id}
                className={`p-4 text-center ${property.area ? getHighlightClass(property.area, Math.min(...areas.filter(a => a > 0)), maxArea, false) : ""}`}
              >
                {property.area ? `${property.area} m²` : "-"}
              </td>
            ))}
          </tr>

          {/* Location */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                Ubicación
              </div>
            </td>
            {properties.map((property) => (
              <td key={property.id} className="p-4 text-center text-sm">
                <div>{property.address}</div>
                <div className="text-muted-foreground">
                  {property.neighborhood ? `${property.neighborhood}, ` : ""}{property.city}
                </div>
              </td>
            ))}
          </tr>

          {/* Year Built */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Año construcción
              </div>
            </td>
            {properties.map((property) => (
              <td key={property.id} className="p-4 text-center">
                {property.yearBuilt || "-"}
              </td>
            ))}
          </tr>

          {/* Parking */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              Estacionamiento
            </td>
            {properties.map((property) => (
              <td key={property.id} className="p-4 text-center">
                {property.parkingSpaces ? `${property.parkingSpaces} lugar${property.parkingSpaces > 1 ? "es" : ""}` : "-"}
              </td>
            ))}
          </tr>

          {/* Amenities Header */}
          <tr className="bg-muted/30">
            <td colSpan={properties.length + 1} className="p-3 font-semibold text-sm">
              Amenidades
            </td>
          </tr>

          {/* Pool */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              Piscina
            </td>
            {properties.map((property) => (
              <td key={property.id} className="p-4">
                {renderBooleanFeature(property.hasPool)}
              </td>
            ))}
          </tr>

          {/* Garden */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              Jardín
            </td>
            {properties.map((property) => (
              <td key={property.id} className="p-4">
                {renderBooleanFeature(property.hasGarden)}
              </td>
            ))}
          </tr>

          {/* Garage */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              Garaje
            </td>
            {properties.map((property) => (
              <td key={property.id} className="p-4">
                {renderBooleanFeature(property.hasGarage)}
              </td>
            ))}
          </tr>

          {/* Security */}
          <tr className="hover:bg-muted/50">
            <td className="p-4 font-medium sticky left-0 bg-background">
              Seguridad
            </td>
            {properties.map((property) => (
              <td key={property.id} className="p-4">
                {renderBooleanFeature(property.hasSecurity)}
              </td>
            ))}
          </tr>

          {/* Price per m² */}
          {properties.some(p => p.area && p.area > 0) && (
            <tr className="hover:bg-muted/50 bg-muted/20">
              <td className="p-4 font-medium sticky left-0 bg-background">
                Precio por m²
              </td>
              {properties.map((property) => {
                const pricePerM2 = property.area && property.area > 0
                  ? Math.round(property.price / property.area)
                  : null;
                const allPricesPerM2 = properties
                  .filter(p => p.area && p.area > 0)
                  .map(p => Math.round(p.price / (p.area || 1)));
                const minPricePerM2 = allPricesPerM2.length > 0 ? Math.min(...allPricesPerM2) : 0;
                const maxPricePerM2 = allPricesPerM2.length > 0 ? Math.max(...allPricesPerM2) : 0;

                return (
                  <td
                    key={property.id}
                    className={`p-4 text-center ${pricePerM2 ? getHighlightClass(pricePerM2, minPricePerM2, maxPricePerM2, true) : ""}`}
                  >
                    {pricePerM2
                      ? formatPrice(pricePerM2, property.currency) + "/m²"
                      : "-"}
                  </td>
                );
              })}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
