import { useEffect, useRef, useCallback } from "react";
import { MapView } from "./Map";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Navigation } from "lucide-react";

interface Property {
  id: number;
  title: string;
  price: number;
  currency: string;
  address: string;
  city: string;
  neighborhood?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  propertyType: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
}

interface ComparisonMapProps {
  properties: Property[];
  onPropertyClick?: (propertyId: number) => void;
}

const PROPERTY_COLORS = [
  "#3B82F6", // Blue
  "#EF4444", // Red
  "#10B981", // Green
  "#F59E0B", // Amber
];

const formatPrice = (price: number, currency: string) => {
  return new Intl.NumberFormat("es-UY", {
    style: "currency",
    currency: currency === "USD" ? "USD" : "UYU",
    maximumFractionDigits: 0,
  }).format(price);
};

export function ComparisonMap({ properties, onPropertyClick }: ComparisonMapProps) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);

  // Filter properties with valid coordinates or addresses
  const validProperties = properties.filter(
    (p) => (p.latitude && p.longitude) || p.address
  );

  // Helper to parse coordinate
  const parseCoord = (coord: number | string | null | undefined): number | null => {
    if (coord === null || coord === undefined) return null;
    const num = typeof coord === 'string' ? parseFloat(coord) : coord;
    return isNaN(num) ? null : num;
  };

  // Calculate center based on properties with coordinates
  const propertiesWithCoords = properties.filter(p => {
    const lat = parseCoord(p.latitude);
    const lng = parseCoord(p.longitude);
    return lat !== null && lng !== null;
  });
  const defaultCenter = propertiesWithCoords.length > 0
    ? {
        lat: propertiesWithCoords.reduce((sum, p) => sum + (parseCoord(p.latitude) || 0), 0) / propertiesWithCoords.length,
        lng: propertiesWithCoords.reduce((sum, p) => sum + (parseCoord(p.longitude) || 0), 0) / propertiesWithCoords.length,
      }
    : { lat: -34.9011, lng: -56.1645 }; // Montevideo default

  const createMarkerContent = (property: Property, index: number) => {
    const color = PROPERTY_COLORS[index % PROPERTY_COLORS.length];
    const div = document.createElement("div");
    div.innerHTML = `
      <div style="
        background-color: ${color};
        color: white;
        padding: 8px 12px;
        border-radius: 20px;
        font-weight: bold;
        font-size: 12px;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 4px;
        transition: transform 0.2s;
      ">
        <span style="
          background: white;
          color: ${color};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
        ">${index + 1}</span>
        ${formatPrice(property.price, property.currency)}
      </div>
    `;
    div.querySelector("div")?.addEventListener("mouseenter", (e) => {
      (e.currentTarget as HTMLElement).style.transform = "scale(1.1)";
    });
    div.querySelector("div")?.addEventListener("mouseleave", (e) => {
      (e.currentTarget as HTMLElement).style.transform = "scale(1)";
    });
    return div;
  };

  const createInfoWindowContent = (property: Property, index: number) => {
    const color = PROPERTY_COLORS[index % PROPERTY_COLORS.length];
    return `
      <div style="padding: 8px; max-width: 250px;">
        <div style="
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        ">
          <span style="
            background: ${color};
            color: white;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: bold;
          ">${index + 1}</span>
          <strong style="font-size: 14px; color: #1f2937;">${property.title}</strong>
        </div>
        <p style="margin: 4px 0; font-size: 18px; font-weight: bold; color: ${color};">
          ${formatPrice(property.price, property.currency)}
        </p>
        <p style="margin: 4px 0; font-size: 12px; color: #6b7280;">
          ${property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1)}
          ${property.bedrooms ? ` • ${property.bedrooms} dorm.` : ""}
          ${property.bathrooms ? ` • ${property.bathrooms} baños` : ""}
        </p>
        <p style="margin: 4px 0; font-size: 12px; color: #6b7280;">
          📍 ${property.neighborhood ? `${property.neighborhood}, ` : ""}${property.city}
        </p>
      </div>
    `;
  };

  const addMarkerForProperty = useCallback(async (
    property: Property,
    index: number,
    map: google.maps.Map
  ) => {
    let position: google.maps.LatLngLiteral | null = null;

    // Use coordinates if available
    if (property.latitude && property.longitude) {
      const lat = typeof property.latitude === 'string' ? parseFloat(property.latitude) : property.latitude;
      const lng = typeof property.longitude === 'string' ? parseFloat(property.longitude) : property.longitude;
      if (!isNaN(lat) && !isNaN(lng)) {
        position = { lat, lng };
      }
    } else if (property.address && geocoderRef.current) {
      // Geocode the address
      try {
        const fullAddress = `${property.address}, ${property.city}, Uruguay`;
        const result = await new Promise<google.maps.GeocoderResult | null>((resolve) => {
          geocoderRef.current!.geocode({ address: fullAddress }, (results, status) => {
            if (status === "OK" && results && results[0]) {
              resolve(results[0]);
            } else {
              resolve(null);
            }
          });
        });
        if (result) {
          position = {
            lat: result.geometry.location.lat(),
            lng: result.geometry.location.lng(),
          };
        }
      } catch (error) {
        console.error("Geocoding error for property:", property.id, error);
      }
    }

    if (!position) return;

    const marker = new google.maps.marker.AdvancedMarkerElement({
      map,
      position,
      title: property.title,
      content: createMarkerContent(property, index),
    });

    marker.addListener("click", () => {
      if (infoWindowRef.current) {
        infoWindowRef.current.setContent(createInfoWindowContent(property, index));
        infoWindowRef.current.open(map, marker);
      }
      onPropertyClick?.(property.id);
    });

    markersRef.current.push(marker);
  }, [onPropertyClick]);

  const handleMapReady = useCallback(async (map: google.maps.Map) => {
    mapRef.current = map;
    geocoderRef.current = new google.maps.Geocoder();
    infoWindowRef.current = new google.maps.InfoWindow();

    // Clear existing markers
    markersRef.current.forEach((marker) => {
      marker.map = null;
    });
    markersRef.current = [];

    // Add markers for all properties
    const markerPromises = validProperties.map((property, index) =>
      addMarkerForProperty(property, index, map)
    );
    await Promise.all(markerPromises);

    // Fit bounds to show all markers
    if (markersRef.current.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      markersRef.current.forEach((marker) => {
        if (marker.position) {
          bounds.extend(marker.position);
        }
      });
      map.fitBounds(bounds);
      
      // Don't zoom in too much for single marker
      const listener = google.maps.event.addListener(map, "idle", () => {
        const zoom = map.getZoom();
        if (zoom && zoom > 16) {
          map.setZoom(16);
        }
        google.maps.event.removeListener(listener);
      });
    }
  }, [validProperties, addMarkerForProperty]);

  // Update markers when properties change
  useEffect(() => {
    if (mapRef.current) {
      handleMapReady(mapRef.current);
    }
  }, [properties]);

  if (validProperties.length === 0) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="text-center text-muted-foreground">
            <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No hay propiedades con ubicación disponible para mostrar en el mapa.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Navigation className="h-5 w-5 text-primary" />
          Ubicación de las propiedades
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative">
          <MapView
            className="h-[400px] rounded-b-lg"
            initialCenter={defaultCenter}
            initialZoom={12}
            onMapReady={handleMapReady}
          />
          
          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3 max-w-[200px]">
            <p className="text-xs font-semibold text-muted-foreground mb-2">Propiedades</p>
            <div className="space-y-1">
              {validProperties.slice(0, 4).map((property, index) => (
                <div key={property.id} className="flex items-center gap-2 text-xs">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white font-bold text-[10px]"
                    style={{ backgroundColor: PROPERTY_COLORS[index % PROPERTY_COLORS.length] }}
                  >
                    {index + 1}
                  </span>
                  <span className="truncate text-gray-700">
                    {property.title.length > 20 ? property.title.substring(0, 20) + "..." : property.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
