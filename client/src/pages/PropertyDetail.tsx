import { useEffect } from "react";
import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ImageGallery } from "@/components/ImageGallery";
import { FavoriteButton } from "@/components/FavoriteButton";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ShareButtons } from "@/components/ShareButtons";
import { ExportToML } from "@/components/ExportToML";
import { ExportToInfoCasas } from "@/components/ExportToInfoCasas";
import { ContactForm } from "@/components/ContactForm";
import { useAuth } from "@/_core/hooks/useAuth";
import { MapView } from "@/components/Map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Bed,
  Bath,
  Square,
  MapPin,
  Car,
  Calendar,
  Eye,
  ArrowLeft,
  Building2,
  Loader2,
  TrendingDown,
  TrendingUp,
  Tractor,
  Mountain,
  Route,
  Navigation,
  Droplets,
  Zap,
  Flame,
  Wifi,
  PipetteIcon,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { SimilarProperties } from "@/components/SimilarProperties";
import { PriceHistoryChart } from "@/components/PriceHistoryChart";

export default function PropertyDetail() {
  const params = useParams<{ id: string }>();
  const propertyId = parseInt(params.id || "0");

  const { data: property, isLoading } = trpc.properties.getById.useQuery(
    { id: propertyId },
    { enabled: propertyId > 0 }
  );

  const { data: priceHistory = [] } = trpc.priceHistory.getByProperty.useQuery(
    { propertyId },
    { enabled: propertyId > 0 }
  );

  const recordViewMutation = trpc.properties.recordView.useMutation();
  const { addToRecentlyViewed } = useRecentlyViewed();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "agent";

  useEffect(() => {
    if (propertyId > 0) {
      recordViewMutation.mutate({ propertyId });
    }
  }, [propertyId]);

  // Add to recently viewed when property data is loaded
  useEffect(() => {
    if (property) {
      addToRecentlyViewed({
        id: property.id,
        title: property.title,
        price: property.price,
        currency: property.currency,
        status: property.status,
        propertyType: property.propertyType,
        city: property.city,
        neighborhood: property.neighborhood || undefined,
        mainImage: property.images?.[0],
        bedrooms: property.bedrooms || undefined,
        bathrooms: property.bathrooms || undefined,
        area: property.area || undefined,
      });
    }
  }, [property, addToRecentlyViewed]);

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      venta: { label: "Venta", className: "status-venta" },
      alquiler: { label: "Alquiler", className: "status-alquiler" },
      alquiler_temporal: { label: "Alquiler Temporal", className: "status-alquiler-temporal" },
      proyecto: { label: "Proyecto", className: "status-proyecto" },
      vendido: { label: "Vendido", className: "status-vendido" },
      alquilado: { label: "Alquilado", className: "status-alquilado" },
    };
    const config = statusConfig[status] || statusConfig.venta;
    return (
      <Badge variant="secondary" className={config.className}>
        {config.label}
      </Badge>
    );
  };

  const getPropertyTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      casa: "Casa",
      apartamento: "Apartamento",
      terreno: "Terreno",
      chacra: "Chacra",
      comercial: "Comercial",
      oficina: "Oficina",
    };
    return types[type] || type;
  };

  const getSoilTypeLabel = (type: string | null) => {
    if (!type) return null;
    const types: Record<string, string> = {
      agricola: "Agrícola",
      ganadero: "Ganadero",
      mixto: "Mixto",
      forestal: "Forestal",
      residencial: "Residencial",
      industrial: "Industrial",
    };
    return types[type] || type;
  };

  const getRoadAccessLabel = (type: string | null) => {
    if (!type) return null;
    const types: Record<string, string> = {
      asfalto: "Asfalto",
      balasto: "Balasto",
      tierra: "Tierra",
      sin_acceso: "Sin acceso directo",
    };
    return types[type] || type;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold">Propiedad no encontrada</h2>
            <p className="text-muted-foreground mt-2">
              La propiedad que buscas no existe o ha sido eliminada
            </p>
            <Link href="/properties">
              <Button className="mt-4">Ver propiedades</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const images = (property.images as string[]) || [];
  const features = property.features
    ? property.features.split(",").map((f) => f.trim())
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-8">
        <div className="container">
          {/* Back button */}
          <Link href="/properties">
            <Button variant="ghost" className="mb-4 gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver a propiedades
            </Button>
          </Link>

          {/* Property Header - Title, price and badges above image */}
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {getStatusBadge(property.status)}
              <Badge variant="outline">
                {getPropertyTypeLabel(property.propertyType)}
              </Badge>
              {property.featured && (
                <Badge className="bg-amber-500 hover:bg-amber-600">
                  Destacado
                </Badge>
              )}
            </div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-2">
              <h1 className="text-2xl md:text-3xl font-bold">{property.title}</h1>
              <div className="flex items-center gap-3">
                <div className="flex items-center">
                  <span className="text-2xl md:text-3xl font-bold text-primary">
                    {formatPrice(property.price, property.currency)}
                  </span>
                  {(property.status === "alquiler" || property.status === "alquiler_temporal") && (
                    <span className="text-muted-foreground ml-1">/mes</span>
                  )}
                </div>
                <a
                  href={`https://wa.me/59891660492?text=${encodeURIComponent(`Hola, me interesa la propiedad "${property.title}" (Ref: ${property.id}). Me gustaría recibir más información.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-semibold px-4 py-2 rounded-lg transition-colors shadow-md hover:shadow-lg"
                >
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  <span className="hidden sm:inline">Consultar</span>
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground mb-3">
              <MapPin className="h-5 w-5" />
              <span>
                {property.address}, {property.city}
                {property.state && `, ${property.state}`},{" "}
                {property.country}
              </span>
            </div>
            
            {/* Quick features */}
            <div className="flex flex-wrap items-center gap-4 text-sm">
              {property.bedrooms !== null && property.bedrooms > 0 && (
                <div className="flex items-center gap-1.5 bg-muted/50 px-3 py-1.5 rounded-full">
                  <Bed className="h-4 w-4 text-primary" />
                  <span className="font-medium">{property.bedrooms}</span>
                  <span className="text-muted-foreground">Dorm.</span>
                </div>
              )}
              {property.bathrooms !== null && property.bathrooms > 0 && (
                <div className="flex items-center gap-1.5 bg-muted/50 px-3 py-1.5 rounded-full">
                  <Bath className="h-4 w-4 text-primary" />
                  <span className="font-medium">{property.bathrooms}</span>
                  <span className="text-muted-foreground">Baños</span>
                </div>
              )}
              {property.area !== null && property.area > 0 && (
                <div className="flex items-center gap-1.5 bg-muted/50 px-3 py-1.5 rounded-full">
                  <Square className="h-4 w-4 text-primary" />
                  <span className="font-medium">{property.area}</span>
                  <span className="text-muted-foreground">m²</span>
                </div>
              )}

            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Image gallery */}
              <ImageGallery 
                images={images} 
                videos={property.videoUrl ? [property.videoUrl] : []} 
                title={property.title} 
              />

              {/* Actions */}
              <div className="space-y-4">
                <div className="flex items-center justify-end">
                  <div className="flex items-center gap-2 flex-wrap">
                    <FavoriteButton propertyId={property.id} variant="button" />
                    <ShareButtons 
                      title={property.title}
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
                    {isAdmin && (
                      <>
                        <ExportToML
                          property={{
                            id: property.id,
                            title: property.title,
                            description: property.description,
                            price: property.price,
                            currency: property.currency,
                            propertyType: property.propertyType,
                            status: property.status,
                            bedrooms: property.bedrooms,
                            bathrooms: property.bathrooms,
                            area: property.area,
                            totalArea: null,
                            address: property.address,
                            city: property.city,
                            neighborhood: property.neighborhood,
                            latitude: property.latitude ? parseFloat(property.latitude) : null,
                            longitude: property.longitude ? parseFloat(property.longitude) : null,
                            images: property.images || [],
                            parkingSpaces: null,
                            hasPool: null,
                            hasGarden: null,
                            hasGarage: null,
                            hasSecurity: null,
                            isFurnished: null,
                            allowsPets: null,
                            maintenanceFee: null,
                          }}
                        />
                        <ExportToInfoCasas
                          property={{
                            id: property.id,
                            title: property.title,
                            description: property.description,
                            price: property.price,
                            currency: property.currency,
                            operationType: property.status,
                            propertyType: property.propertyType,
                            bedrooms: property.bedrooms || 0,
                            bathrooms: property.bathrooms || 0,
                            area: property.area || 0,
                            address: property.address,
                            city: property.city,
                            neighborhood: property.neighborhood || undefined,
                            latitude: property.latitude ? parseFloat(property.latitude) : undefined,
                            longitude: property.longitude ? parseFloat(property.longitude) : undefined,
                            images: property.images || [],
                            videoUrl: property.videoUrl || undefined,
                          }}
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Features grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {property.bedrooms !== null && property.bedrooms > 0 && (
                  <Card>
                    <CardContent className="flex items-center gap-3 p-4">
                      <Bed className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-2xl font-bold">{property.bedrooms}</p>
                        <p className="text-sm text-muted-foreground">
                          Dormitorios
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
                {property.bathrooms !== null && property.bathrooms > 0 && (
                  <Card>
                    <CardContent className="flex items-center gap-3 p-4">
                      <Bath className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-2xl font-bold">{property.bathrooms}</p>
                        <p className="text-sm text-muted-foreground">Baños</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
                {property.area && (
                  <Card>
                    <CardContent className="flex items-center gap-3 p-4">
                      <Square className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-2xl font-bold">{property.area}</p>
                        <p className="text-sm text-muted-foreground">m²</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
                {property.parking !== null && property.parking > 0 && (
                  <Card>
                    <CardContent className="flex items-center gap-3 p-4">
                      <Car className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-2xl font-bold">{property.parking}</p>
                        <p className="text-sm text-muted-foreground">
                          Estacionamiento
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle>Descripción</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap">{property.description}</p>
                </CardContent>
              </Card>

              {/* Additional features */}
              {features.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Características</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {features.map((feature, index) => (
                        <Badge key={index} variant="secondary">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Rural characteristics - only for chacra or terreno */}
              {(property.propertyType === "chacra" || property.propertyType === "terreno") && (
                (property.hectares || property.soilType || property.roadAccess || property.distanceToCity ||
                 property.hasWater || property.hasElectricity || property.hasGas || property.hasInternet || property.hasSewage) && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Tractor className="h-5 w-5 text-primary" />
                        Características Rurales
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Rural info grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {property.hectares && (
                          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                            <Mountain className="h-5 w-5 text-primary" />
                            <div>
                              <p className="text-lg font-bold">{property.hectares}</p>
                              <p className="text-sm text-muted-foreground">Hectáreas</p>
                            </div>
                          </div>
                        )}
                        {property.soilType && (
                          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                            <PipetteIcon className="h-5 w-5 text-primary" />
                            <div>
                              <p className="text-lg font-bold">{getSoilTypeLabel(property.soilType)}</p>
                              <p className="text-sm text-muted-foreground">Tipo de suelo</p>
                            </div>
                          </div>
                        )}
                        {property.roadAccess && (
                          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                            <Route className="h-5 w-5 text-primary" />
                            <div>
                              <p className="text-lg font-bold">{getRoadAccessLabel(property.roadAccess)}</p>
                              <p className="text-sm text-muted-foreground">Acceso vial</p>
                            </div>
                          </div>
                        )}
                        {property.distanceToCity && (
                          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                            <Navigation className="h-5 w-5 text-primary" />
                            <div>
                              <p className="text-lg font-bold">{property.distanceToCity} km</p>
                              <p className="text-sm text-muted-foreground">A la ciudad</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Services available */}
                      {(property.hasWater || property.hasElectricity || property.hasGas || property.hasInternet || property.hasSewage) && (
                        <div>
                          <h4 className="text-sm font-semibold text-muted-foreground mb-3">Servicios disponibles</h4>
                          <div className="flex flex-wrap gap-3">
                            {property.hasWater && (
                              <div className="flex items-center gap-2 px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
                                <Droplets className="h-4 w-4" />
                                <span className="text-sm font-medium">Agua</span>
                              </div>
                            )}
                            {property.hasElectricity && (
                              <div className="flex items-center gap-2 px-3 py-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded-full">
                                <Zap className="h-4 w-4" />
                                <span className="text-sm font-medium">Electricidad</span>
                              </div>
                            )}
                            {property.hasGas && (
                              <div className="flex items-center gap-2 px-3 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full">
                                <Flame className="h-4 w-4" />
                                <span className="text-sm font-medium">Gas</span>
                              </div>
                            )}
                            {property.hasInternet && (
                              <div className="flex items-center gap-2 px-3 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full">
                                <Wifi className="h-4 w-4" />
                                <span className="text-sm font-medium">Internet</span>
                              </div>
                            )}
                            {property.hasSewage && (
                              <div className="flex items-center gap-2 px-3 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full">
                                <PipetteIcon className="h-4 w-4" />
                                <span className="text-sm font-medium">Saneamiento</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* GPS Coordinates */}
                      {property.latitude && property.longitude && (
                        <div>
                          <h4 className="text-sm font-semibold text-muted-foreground mb-3">Ubicación GPS</h4>
                          <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-5 w-5 text-primary" />
                              <div>
                                <p className="text-sm text-muted-foreground">Coordenadas</p>
                                <p className="font-mono text-sm">{property.latitude}, {property.longitude}</p>
                              </div>
                            </div>
                            <a
                              href={`https://www.google.com/maps?q=${property.latitude},${property.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-auto"
                            >
                              <Button variant="outline" size="sm" className="gap-2">
                                <Navigation className="h-4 w-4" />
                                Ver en Google Maps
                              </Button>
                            </a>
                          </div>

                          {/* Mapa interactivo */}
                          <div className="mt-4">
                            <h4 className="text-sm font-semibold text-muted-foreground mb-3">Mapa</h4>
                            <div className="rounded-lg overflow-hidden border">
                              <MapView
                                className="h-[300px]"
                                initialCenter={{
                                  lat: parseFloat(property.latitude || "0"),
                                  lng: parseFloat(property.longitude || "0")
                                }}
                                initialZoom={15}
                                onMapReady={(map) => {
                                  // Agregar marcador en la ubicación de la propiedad
                                  new google.maps.marker.AdvancedMarkerElement({
                                    map,
                                    position: {
                                      lat: parseFloat(property.latitude || "0"),
                                      lng: parseFloat(property.longitude || "0")
                                    },
                                    title: property.title,
                                  });
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              )}

              {/* Price history */}
              {priceHistory.length > 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Historial de precios</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {priceHistory.slice(0, 5).map((record, index) => (
                        <div
                          key={record.id}
                          className="flex items-center justify-between py-2 border-b last:border-0"
                        >
                          <div className="flex items-center gap-2">
                            {record.changePercentage &&
                            parseFloat(record.changePercentage) < 0 ? (
                              <TrendingDown className="h-4 w-4 text-green-500" />
                            ) : record.changePercentage &&
                              parseFloat(record.changePercentage) > 0 ? (
                              <TrendingUp className="h-4 w-4 text-red-500" />
                            ) : null}
                            <span className="font-medium">
                              {formatPrice(record.newPrice || 0, property.currency)}
                            </span>
                            {record.changePercentage && (
                              <span
                                className={`text-sm ${
                                  parseFloat(record.changePercentage) < 0
                                    ? "text-green-500"
                                    : "text-red-500"
                                }`}
                              >
                                ({parseFloat(record.changePercentage) > 0 ? "+" : ""}
                                {parseFloat(record.changePercentage).toFixed(1)}%)
                              </span>
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(record.createdAt), {
                              addSuffix: true,
                              locale: es,
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Property details */}
              <Card>
                <CardHeader>
                  <CardTitle>Detalles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {property.yearBuilt && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          Año de construcción: {property.yearBuilt}
                        </span>
                      </div>
                    )}
                    {property.views !== null && (
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          {property.views} visitas
                        </span>
                      </div>
                    )}
                    {property.zipCode && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          Código postal: {property.zipCode}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Contact card */}
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>¿Te interesa esta propiedad?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* WhatsApp button */}
                  {property.whatsappNumber && (
                    <WhatsAppButton
                      propertyId={property.id}
                      agentId={property.agentId}
                      phoneNumber={property.whatsappNumber}
                      propertyTitle={property.title}
                      variant="full"
                    />
                  )}
                  <Separator />
                  <ContactForm
                    propertyId={property.id}
                    propertyTitle={property.title}
                  />
                  <Separator />
                  <ShareButtons
                    title={property.title}
                    variant="expanded"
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
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Price History Chart */}
        {priceHistory.length > 0 && (
          <div className="container py-8">
            <PriceHistoryChart
              priceHistory={priceHistory}
              currentPrice={property.price}
              currency={property.currency}
            />
          </div>
        )}

        {/* Similar Properties Section */}
        <SimilarProperties propertyId={property.id} />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
