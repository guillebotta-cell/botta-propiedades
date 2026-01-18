import { useState, useCallback, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Header } from "@/components/Header";
import { MapView } from "@/components/Map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  MapPin,
  Search,
  Loader2,
  List,
  X,
  Navigation,
  Building2,
  SlidersHorizontal,
  DollarSign,
  Home,
  BedDouble,
  Filter,
  RotateCcw,
  Ruler,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Calendar,
} from "lucide-react";
import { Link } from "wouter";
import { SavedSearchesPanel } from "@/components/SavedSearchesPanel";
import { useAuth } from "@/_core/hooks/useAuth";

export default function PropertyMap() {
  const { user } = useAuth();
  const [searchAddress, setSearchAddress] = useState("");
  const [selectedProperty, setSelectedProperty] = useState<number | null>(null);
  const [showList, setShowList] = useState(false);
  const [propertyType, setPropertyType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  
  // Nuevos filtros avanzados
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000000]);
  const [city, setCity] = useState<string>("all");
  const [bedrooms, setBedrooms] = useState<string>("all");
  const [areaRange, setAreaRange] = useState<[number, number]>([0, 1000]);
  const [showFilters, setShowFilters] = useState(false);
  
  // Ordenamiento
  const [sortBy, setSortBy] = useState<"price" | "date" | "area">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);

  // Obtener todas las propiedades para extraer ciudades únicas
  const { data: allProperties = [] } = trpc.properties.filter.useQuery({});

  // Extraer ciudades únicas
  const uniqueCities = Array.from(new Set(allProperties.map((p) => p.city).filter(Boolean))).sort();

  // Filtrar propiedades con los nuevos filtros
  const { data: properties = [], isLoading } = trpc.properties.filter.useQuery({
    propertyType: propertyType !== "all" ? propertyType : undefined,
    status: status !== "all" ? status : undefined,
    minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
    maxPrice: priceRange[1] < 2000000 ? priceRange[1] : undefined,
    city: city !== "all" ? city : undefined,
    bedrooms: bedrooms !== "all" ? parseInt(bedrooms) : undefined,
    minArea: areaRange[0] > 0 ? areaRange[0] : undefined,
    maxArea: areaRange[1] < 1000 ? areaRange[1] : undefined,
    sortBy,
    sortOrder,
  });

  // Filter properties with coordinates
  const propertiesWithCoords = properties.filter(
    (p) => p.latitude && p.longitude
  ) as (typeof properties[0] & { latitude: number; longitude: number })[];

  // Contar filtros activos
  const activeFiltersCount = [
    propertyType !== "all",
    status !== "all",
    priceRange[0] > 0 || priceRange[1] < 2000000,
    city !== "all",
    bedrooms !== "all",
    areaRange[0] > 0 || areaRange[1] < 1000,
  ].filter(Boolean).length;

  const handleMapReady = useCallback(
    (map: google.maps.Map) => {
      mapRef.current = map;
      geocoderRef.current = new google.maps.Geocoder();
      infoWindowRef.current = new google.maps.InfoWindow();

      // Add markers for properties
      updateMarkers();
    },
    [propertiesWithCoords]
  );

  const updateMarkers = useCallback(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => {
      marker.map = null;
    });
    markersRef.current = [];

    // Add new markers
    propertiesWithCoords.forEach((property) => {
      const getMarkerColor = (status: string) => {
        switch (status) {
          case "venta":
            return "#22c55e";
          case "alquiler":
            return "#3b82f6";
          case "alquiler_temporal":
            return "#8b5cf6";
          case "proyecto":
            return "#f59e0b";
          case "vendido":
          case "alquilado":
            return "#6b7280";
          default:
            return "#3b82f6";
        }
      };

      const markerContent = document.createElement("div");
      markerContent.className = "property-marker";
      markerContent.innerHTML = `
        <div style="
          background: ${getMarkerColor(property.status)};
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          cursor: pointer;
          white-space: nowrap;
        ">
          $${(property.price / 1000).toFixed(0)}k
        </div>
      `;

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current,
        position: { lat: property.latitude, lng: property.longitude },
        content: markerContent,
        title: property.title,
      });

      marker.addListener("click", () => {
        setSelectedProperty(property.id);

        if (infoWindowRef.current) {
          infoWindowRef.current.setContent(`
            <div style="max-width: 200px; padding: 8px;">
              <h3 style="font-weight: bold; margin-bottom: 4px;">${property.title}</h3>
              <p style="color: #666; font-size: 14px; margin-bottom: 4px;">
                ${property.address}, ${property.city}
              </p>
              <p style="font-weight: bold; color: #2563eb; font-size: 16px;">
                $${property.price.toLocaleString()} ${property.currency}
              </p>
              <a href="/properties/${property.id}" style="
                display: inline-block;
                margin-top: 8px;
                padding: 4px 12px;
                background: #2563eb;
                color: white;
                border-radius: 4px;
                text-decoration: none;
                font-size: 12px;
              ">Ver detalles</a>
            </div>
          `);
          infoWindowRef.current.open(mapRef.current, marker);
        }
      });

      markersRef.current.push(marker);
    });

    // Fit bounds to show all markers
    if (propertiesWithCoords.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      propertiesWithCoords.forEach((p) => {
        bounds.extend({ lat: p.latitude, lng: p.longitude });
      });
      mapRef.current?.fitBounds(bounds, 50);
    }
  }, [propertiesWithCoords]);

  // Update markers when properties change
  useEffect(() => {
    if (mapRef.current) {
      updateMarkers();
    }
  }, [propertiesWithCoords, updateMarkers]);

  const handleSearch = async () => {
    if (!geocoderRef.current || !searchAddress) return;

    try {
      const result = await geocoderRef.current.geocode({
        address: searchAddress + ", Uruguay",
      });

      if (result.results[0]) {
        const location = result.results[0].geometry.location;
        mapRef.current?.setCenter(location);
        mapRef.current?.setZoom(14);
      }
    } catch (error) {
      console.error("Geocoding error:", error);
    }
  };

  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          mapRef.current?.setCenter(pos);
          mapRef.current?.setZoom(14);
        },
        () => {
          console.error("Error getting location");
        }
      );
    }
  };

  const handleResetFilters = () => {
    setPropertyType("all");
    setStatus("all");
    setPriceRange([0, 2000000]);
    setCity("all");
    setBedrooms("all");
    setAreaRange([0, 1000]);
  };

  const selectedPropertyData = properties.find((p) => p.id === selectedProperty);

  const formatPrice = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    return `$${(value / 1000).toFixed(0)}k`;
  };

  const formatArea = (value: number) => {
    return `${value} m²`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 flex flex-col">
        {/* Search bar and filters */}
        <div className="border-b bg-background p-4">
          <div className="container">
            <div className="flex flex-wrap gap-3 items-center">
              {/* Search input */}
              <div className="flex-1 min-w-[200px] flex gap-2">
                <Input
                  placeholder="Buscar dirección..."
                  value={searchAddress}
                  onChange={(e) => setSearchAddress(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
                <Button onClick={handleSearch}>
                  <Search className="h-4 w-4" />
                </Button>
              </div>

              {/* Quick filters - visible on desktop */}
              <div className="hidden lg:flex gap-2">
                <Select value={propertyType} onValueChange={setPropertyType}>
                  <SelectTrigger className="w-[140px]">
                    <Home className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los tipos</SelectItem>
                    <SelectItem value="casa">Casa</SelectItem>
                    <SelectItem value="apartamento">Apartamento</SelectItem>
                    <SelectItem value="terreno">Terreno</SelectItem>
                    <SelectItem value="chacra">Chacra</SelectItem>
                    <SelectItem value="comercial">Comercial</SelectItem>
                    <SelectItem value="oficina">Oficina</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="venta">Venta</SelectItem>
                    <SelectItem value="alquiler">Alquiler</SelectItem>
                    <SelectItem value="alquiler_temporal">Alquiler Temporal</SelectItem>
                    <SelectItem value="proyecto">Proyecto</SelectItem>
                  </SelectContent>
                </Select>

                {/* Price filter popover */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[160px] justify-start">
                      <DollarSign className="h-4 w-4 mr-2" />
                      {priceRange[0] > 0 || priceRange[1] < 2000000
                        ? `${formatPrice(priceRange[0])} - ${formatPrice(priceRange[1])}`
                        : "Precio"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-4">
                      <h4 className="font-medium">Rango de precio</h4>
                      <Slider
                        value={priceRange}
                        onValueChange={(value) => setPriceRange(value as [number, number])}
                        min={0}
                        max={2000000}
                        step={10000}
                        className="mt-6"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>{formatPrice(priceRange[0])}</span>
                        <span>{formatPrice(priceRange[1])}</span>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>

                {/* City filter */}
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger className="w-[150px]">
                    <MapPin className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Ciudad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las ciudades</SelectItem>
                    {uniqueCities.map((cityName) => (
                      <SelectItem key={cityName} value={cityName}>
                        {cityName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Bedrooms filter */}
                <Select value={bedrooms} onValueChange={setBedrooms}>
                  <SelectTrigger className="w-[140px]">
                    <BedDouble className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Dormitorios" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Cualquier</SelectItem>
                    <SelectItem value="1">1 dormitorio</SelectItem>
                    <SelectItem value="2">2 dormitorios</SelectItem>
                    <SelectItem value="3">3 dormitorios</SelectItem>
                    <SelectItem value="4">4+ dormitorios</SelectItem>
                  </SelectContent>
                </Select>

                {/* Area filter popover */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[160px] justify-start">
                      <Ruler className="h-4 w-4 mr-2" />
                      {areaRange[0] > 0 || areaRange[1] < 1000
                        ? `${formatArea(areaRange[0])} - ${formatArea(areaRange[1])}`
                        : "Superficie"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-4">
                      <h4 className="font-medium">Superficie (m²)</h4>
                      <Slider
                        value={areaRange}
                        onValueChange={(value) => setAreaRange(value as [number, number])}
                        min={0}
                        max={1000}
                        step={10}
                        className="mt-6"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>{formatArea(areaRange[0])}</span>
                        <span>{formatArea(areaRange[1])}</span>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Mobile filters button */}
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden relative">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Filtros
                    {activeFiltersCount > 0 && (
                      <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center">
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[80vh]">
                  <SheetHeader>
                    <SheetTitle>Filtros</SheetTitle>
                  </SheetHeader>
                  <ScrollArea className="h-full py-4">
                    <div className="space-y-6">
                      {/* Tipo de propiedad */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                          <Home className="h-4 w-4" />
                          Tipo de propiedad
                        </label>
                        <Select value={propertyType} onValueChange={setPropertyType}>
                          <SelectTrigger>
                            <SelectValue placeholder="Todos los tipos" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todos los tipos</SelectItem>
                            <SelectItem value="casa">Casa</SelectItem>
                            <SelectItem value="apartamento">Apartamento</SelectItem>
                            <SelectItem value="terreno">Terreno</SelectItem>
                            <SelectItem value="chacra">Chacra</SelectItem>
                            <SelectItem value="comercial">Comercial</SelectItem>
                            <SelectItem value="oficina">Oficina</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Estado */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Estado</label>
                        <Select value={status} onValueChange={setStatus}>
                          <SelectTrigger>
                            <SelectValue placeholder="Todos" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todos</SelectItem>
                            <SelectItem value="venta">Venta</SelectItem>
                            <SelectItem value="alquiler">Alquiler</SelectItem>
                            <SelectItem value="alquiler_temporal">Alquiler Temporal</SelectItem>
                            <SelectItem value="proyecto">Proyecto</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Precio */}
                      <div className="space-y-4">
                        <label className="text-sm font-medium flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          Rango de precio
                        </label>
                        <Slider
                          value={priceRange}
                          onValueChange={(value) => setPriceRange(value as [number, number])}
                          min={0}
                          max={2000000}
                          step={10000}
                        />
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>{formatPrice(priceRange[0])}</span>
                          <span>{formatPrice(priceRange[1])}</span>
                        </div>
                      </div>

                      {/* Ciudad */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Ciudad
                        </label>
                        <Select value={city} onValueChange={setCity}>
                          <SelectTrigger>
                            <SelectValue placeholder="Todas las ciudades" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Todas las ciudades</SelectItem>
                            {uniqueCities.map((cityName) => (
                              <SelectItem key={cityName} value={cityName}>
                                {cityName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Dormitorios */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                          <BedDouble className="h-4 w-4" />
                          Dormitorios
                        </label>
                        <Select value={bedrooms} onValueChange={setBedrooms}>
                          <SelectTrigger>
                            <SelectValue placeholder="Cualquier cantidad" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Cualquier cantidad</SelectItem>
                            <SelectItem value="1">1 dormitorio</SelectItem>
                            <SelectItem value="2">2 dormitorios</SelectItem>
                            <SelectItem value="3">3 dormitorios</SelectItem>
                            <SelectItem value="4">4+ dormitorios</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Superficie */}
                      <div className="space-y-4">
                        <label className="text-sm font-medium flex items-center gap-2">
                          <Ruler className="h-4 w-4" />
                          Superficie (m²)
                        </label>
                        <Slider
                          value={areaRange}
                          onValueChange={(value) => setAreaRange(value as [number, number])}
                          min={0}
                          max={1000}
                          step={10}
                        />
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>{formatArea(areaRange[0])}</span>
                          <span>{formatArea(areaRange[1])}</span>
                        </div>
                      </div>

                      {/* Ordenamiento */}
                      <div className="space-y-2 pt-4 border-t">
                        <label className="text-sm font-medium flex items-center gap-2">
                          <ArrowUpDown className="h-4 w-4" />
                          Ordenar por
                        </label>
                        <Select value={sortBy} onValueChange={(v) => setSortBy(v as "price" | "date" | "area")}>
                          <SelectTrigger>
                            <SelectValue placeholder="Ordenar por" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="date">Fecha de publicación</SelectItem>
                            <SelectItem value="price">Precio</SelectItem>
                            <SelectItem value="area">Superficie</SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="flex gap-2">
                          <Button
                            variant={sortOrder === "desc" ? "default" : "outline"}
                            size="sm"
                            className="flex-1"
                            onClick={() => setSortOrder("desc")}
                          >
                            <ArrowDown className="h-4 w-4 mr-1" />
                            {sortBy === "price" ? "Mayor a menor" : sortBy === "area" ? "Mayor a menor" : "Más reciente"}
                          </Button>
                          <Button
                            variant={sortOrder === "asc" ? "default" : "outline"}
                            size="sm"
                            className="flex-1"
                            onClick={() => setSortOrder("asc")}
                          >
                            <ArrowUp className="h-4 w-4 mr-1" />
                            {sortBy === "price" ? "Menor a mayor" : sortBy === "area" ? "Menor a mayor" : "Más antigua"}
                          </Button>
                        </div>
                      </div>

                      {/* Botones */}
                      <div className="flex gap-2 pt-4">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={handleResetFilters}
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Limpiar
                        </Button>
                        <Button
                          className="flex-1"
                          onClick={() => setShowFilters(false)}
                        >
                          Ver {propertiesWithCoords.length} resultados
                        </Button>
                      </div>
                    </div>
                  </ScrollArea>
                </SheetContent>
              </Sheet>

              {/* Reset filters button */}
              {activeFiltersCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="hidden lg:flex"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Limpiar filtros
                </Button>
              )}

              <Button variant="outline" onClick={handleLocateMe}>
                <Navigation className="h-4 w-4 mr-2" />
                Mi ubicación
              </Button>

              <Button
                variant="outline"
                onClick={() => setShowList(!showList)}
              >
                <List className="h-4 w-4 mr-2" />
                {showList ? "Ocultar" : "Lista"}
              </Button>
            </div>

            {/* Active filters badges */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {propertyType !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {propertyType}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setPropertyType("all")}
                    />
                  </Badge>
                )}
                {status !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {status}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setStatus("all")}
                    />
                  </Badge>
                )}
                {(priceRange[0] > 0 || priceRange[1] < 2000000) && (
                  <Badge variant="secondary" className="gap-1">
                    {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setPriceRange([0, 2000000])}
                    />
                  </Badge>
                )}
                {city !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {city}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setCity("all")}
                    />
                  </Badge>
                )}
                {bedrooms !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {bedrooms} dorm.
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setBedrooms("all")}
                    />
                  </Badge>
                )}
                {(areaRange[0] > 0 || areaRange[1] < 1000) && (
                  <Badge variant="secondary" className="gap-1">
                    {formatArea(areaRange[0])} - {formatArea(areaRange[1])}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setAreaRange([0, 1000])}
                    />
                  </Badge>
                )}
              </div>
            )}

            {/* Results count */}
            <div className="mt-3 text-sm text-muted-foreground">
              {propertiesWithCoords.length} propiedades encontradas con ubicación
            </div>

            {/* Saved searches panel for authenticated users */}
            {user && (
              <div className="mt-4 pt-4 border-t">
                <SavedSearchesPanel
                  currentFilters={{
                    propertyType: propertyType !== "all" ? propertyType : undefined,
                    status: status !== "all" ? status : undefined,
                    city: city !== "all" ? city : undefined,
                    minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
                    maxPrice: priceRange[1] < 2000000 ? priceRange[1] : undefined,
                    bedrooms: bedrooms !== "all" ? parseInt(bedrooms) : undefined,
                    minArea: areaRange[0] > 0 ? areaRange[0] : undefined,
                    maxArea: areaRange[1] < 1000 ? areaRange[1] : undefined,
                  }}
                  onApplySearch={(filters) => {
                    setPropertyType(filters.propertyType || "all");
                    setStatus(filters.status || "all");
                    setCity(filters.city || "all");
                    setPriceRange([
                      filters.minPrice || 0,
                      filters.maxPrice || 2000000,
                    ]);
                    setBedrooms(filters.bedrooms?.toString() || "all");
                    setAreaRange([
                      filters.minArea || 0,
                      filters.maxArea || 1000,
                    ]);
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Map and list */}
        <div className="flex-1 flex relative">
          {/* Map */}
          <div className="flex-1">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <MapView
                onMapReady={handleMapReady}
                className="w-full h-full min-h-[500px]"
              />
            )}
          </div>

          {/* Property list sidebar */}
          {showList && (
            <div className="w-96 border-l bg-background flex flex-col">
              <div className="p-4 border-b flex items-center justify-between">
                <h3 className="font-semibold">
                  {propertiesWithCoords.length} propiedades
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowList(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  {propertiesWithCoords.map((property) => (
                    <Card
                      key={property.id}
                      className={`cursor-pointer transition-colors ${
                        selectedProperty === property.id
                          ? "ring-2 ring-primary"
                          : ""
                      }`}
                      onClick={() => {
                        setSelectedProperty(property.id);
                        if (mapRef.current && property.latitude && property.longitude) {
                          mapRef.current.setCenter({
                            lat: property.latitude,
                            lng: property.longitude,
                          });
                          mapRef.current.setZoom(16);
                        }
                      }}
                    >
                      <CardContent className="p-3">
                        <div className="flex gap-3">
                          <img
                            src={
                              (property.images as string[])?.[0] ||
                              "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=200"
                            }
                            alt={property.title}
                            className="w-20 h-20 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm line-clamp-1">
                              {property.title}
                            </h4>
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {property.address}
                            </p>
                            <p className="text-sm font-bold text-primary mt-1">
                              ${property.price.toLocaleString()}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge
                                variant="secondary"
                                className={`text-xs status-${property.status}`}
                              >
                                {({
                                  venta: "Venta",
                                  alquiler: "Alquiler",
                                  alquiler_temporal: "Temporal",
                                  proyecto: "Proyecto",
                                  vendido: "Vendido",
                                  alquilado: "Alquilado",
                                } as Record<string, string>)[property.status] || property.status}
                              </Badge>
                              {property.bedrooms && (
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <BedDouble className="h-3 w-3" />
                                  {property.bedrooms}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {propertiesWithCoords.length === 0 && (
                    <div className="text-center py-8">
                      <Building2 className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        No hay propiedades con estos filtros
                      </p>
                      <Button
                        variant="link"
                        size="sm"
                        onClick={handleResetFilters}
                        className="mt-2"
                      >
                        Limpiar filtros
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Selected property popup */}
          {selectedPropertyData && !showList && (
            <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96">
              <Card>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <img
                      src={
                        (selectedPropertyData.images as string[])?.[0] ||
                        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=200"
                      }
                      alt={selectedPropertyData.title}
                      className="w-24 h-24 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold line-clamp-1">
                        {selectedPropertyData.title}
                      </h4>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        <MapPin className="h-3 w-3 inline mr-1" />
                        {selectedPropertyData.address}, {selectedPropertyData.city}
                      </p>
                      <p className="text-lg font-bold text-primary mt-2">
                        ${selectedPropertyData.price.toLocaleString()}{" "}
                        {selectedPropertyData.currency}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Link href={`/properties/${selectedPropertyData.id}`}>
                          <Button size="sm">Ver detalles</Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedProperty(null)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Legend */}
          <div className="absolute top-4 left-4 bg-background/95 backdrop-blur-sm rounded-lg shadow-lg p-3">
            <h4 className="text-xs font-semibold mb-2">Leyenda</h4>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-green-500"></div>
                <span>Venta</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-blue-500"></div>
                <span>Alquiler</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-purple-500"></div>
                <span>Temporal</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-amber-500"></div>
                <span>Proyecto</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
