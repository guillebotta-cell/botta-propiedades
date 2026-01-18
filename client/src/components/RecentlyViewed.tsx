import { Link } from "wouter";
import { useRecentlyViewed, RecentlyViewedItem } from "@/hooks/useRecentlyViewed";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, X, Trash2, MapPin, BedDouble, Bath, Maximize } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface RecentlyViewedProps {
  limit?: number;
  showClearButton?: boolean;
  compact?: boolean;
  className?: string;
}

export function RecentlyViewed({
  limit = 6,
  showClearButton = true,
  compact = false,
  className = "",
}: RecentlyViewedProps) {
  const { recentlyViewed, removeFromRecentlyViewed, clearRecentlyViewed } = useRecentlyViewed();

  if (recentlyViewed.length === 0) {
    return null;
  }

  const displayItems = recentlyViewed.slice(0, limit);

  const formatPrice = (price: number, currency: string, status: string) => {
    const formatted = new Intl.NumberFormat("es-UY", {
      style: "decimal",
      maximumFractionDigits: 0,
    }).format(price);
    
    const suffix = status === "alquiler" || status === "alquiler_temporal" ? "/mes" : "";
    return `${currency === "USD" ? "US$" : "$"} ${formatted}${suffix}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "venta":
        return "bg-green-500";
      case "alquiler":
        return "bg-blue-500";
      case "alquiler_temporal":
        return "bg-purple-500";
      case "proyecto":
        return "bg-amber-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "venta":
        return "Venta";
      case "alquiler":
        return "Alquiler";
      case "alquiler_temporal":
        return "Temporal";
      case "proyecto":
        return "Proyecto";
      default:
        return status;
    }
  };

  if (compact) {
    return (
      <div className={`space-y-3 ${className}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Vistos recientemente
          </h3>
          {showClearButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearRecentlyViewed}
              className="h-7 text-xs text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Limpiar
            </Button>
          )}
        </div>
        <div className="space-y-2">
          {displayItems.map((item) => (
            <Link key={item.id} href={`/properties/${item.id}`}>
              <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group">
                <div className="relative w-16 h-12 rounded overflow-hidden flex-shrink-0">
                  {item.mainImage ? (
                    <img
                      src={item.mainImage}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatPrice(item.price, item.currency, item.status)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeFromRecentlyViewed(item.id);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className={`py-12 ${className}`}>
      <div className="container">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-[#2E3376] flex items-center gap-3">
              <Clock className="h-7 w-7" />
              Vistos recientemente
            </h2>
            <p className="text-muted-foreground mt-1">
              Propiedades que has visitado anteriormente
            </p>
          </div>
          {showClearButton && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearRecentlyViewed}
              className="text-muted-foreground hover:text-destructive hover:border-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Limpiar historial
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayItems.map((item) => (
            <RecentlyViewedCard
              key={item.id}
              item={item}
              onRemove={() => removeFromRecentlyViewed(item.id)}
              formatPrice={formatPrice}
              getStatusColor={getStatusColor}
              getStatusLabel={getStatusLabel}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

interface RecentlyViewedCardProps {
  item: RecentlyViewedItem;
  onRemove: () => void;
  formatPrice: (price: number, currency: string, status: string) => string;
  getStatusColor: (status: string) => string;
  getStatusLabel: (status: string) => string;
}

function RecentlyViewedCard({
  item,
  onRemove,
  formatPrice,
  getStatusColor,
  getStatusLabel,
}: RecentlyViewedCardProps) {
  const timeAgo = formatDistanceToNow(new Date(item.viewedAt), {
    addSuffix: true,
    locale: es,
  });

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300">
      <div className="relative">
        <Link href={`/properties/${item.id}`}>
          <div className="aspect-[4/3] overflow-hidden">
            {item.mainImage ? (
              <img
                src={item.mainImage}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <MapPin className="h-12 w-12 text-muted-foreground" />
              </div>
            )}
          </div>
        </Link>
        
        {/* Status badge */}
        <Badge
          className={`absolute top-3 left-3 ${getStatusColor(item.status)} text-white`}
        >
          {getStatusLabel(item.status)}
        </Badge>

        {/* Remove button */}
        <Button
          variant="secondary"
          size="icon"
          className="absolute top-3 right-3 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 hover:bg-white"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRemove();
          }}
        >
          <X className="h-4 w-4" />
        </Button>

        {/* Price badge */}
        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-md">
          <span className="font-bold text-[#2E3376]">
            {formatPrice(item.price, item.currency, item.status)}
          </span>
        </div>
      </div>

      <CardContent className="p-4">
        <Link href={`/properties/${item.id}`}>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-xs">
                {item.propertyType}
              </Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {timeAgo}
              </span>
            </div>
            
            <h3 className="font-semibold line-clamp-1 group-hover:text-[#2E3376] transition-colors">
              {item.title}
            </h3>
            
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {item.neighborhood ? `${item.neighborhood}, ` : ""}{item.city}
            </p>

            {/* Features */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground pt-1">
              {item.bedrooms !== undefined && item.bedrooms > 0 && (
                <span className="flex items-center gap-1">
                  <BedDouble className="h-4 w-4" />
                  {item.bedrooms}
                </span>
              )}
              {item.bathrooms !== undefined && item.bathrooms > 0 && (
                <span className="flex items-center gap-1">
                  <Bath className="h-4 w-4" />
                  {item.bathrooms}
                </span>
              )}
              {item.area !== undefined && item.area > 0 && (
                <span className="flex items-center gap-1">
                  <Maximize className="h-4 w-4" />
                  {item.area} m²
                </span>
              )}
            </div>
          </div>
        </Link>
      </CardContent>
    </Card>
  );
}

export default RecentlyViewed;
