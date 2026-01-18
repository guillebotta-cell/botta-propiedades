import { useState, useRef, useEffect } from "react";
import { MapView } from "./Map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { MapPin, Search, Target, X } from "lucide-react";

interface LocationPickerProps {
  latitude: string;
  longitude: string;
  onLocationChange: (lat: string, lng: string) => void;
}

export function LocationPicker({
  latitude,
  longitude,
  onLocationChange,
}: LocationPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempLat, setTempLat] = useState(latitude);
  const [tempLng, setTempLng] = useState(longitude);
  const [searchAddress, setSearchAddress] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);

  // Default center (Uruguay)
  const defaultCenter = { lat: -34.9011, lng: -56.1645 };

  const getInitialCenter = () => {
    if (latitude && longitude) {
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        return { lat, lng };
      }
    }
    return defaultCenter;
  };

  const updateMarker = (position: google.maps.LatLngLiteral) => {
    if (!mapRef.current) return;

    // Remove existing marker
    if (markerRef.current) {
      markerRef.current.map = null;
    }

    // Create new marker
    markerRef.current = new google.maps.marker.AdvancedMarkerElement({
      map: mapRef.current,
      position,
      title: "Ubicación seleccionada",
      gmpDraggable: true,
    });

    // Add drag listener
    markerRef.current.addListener("dragend", () => {
      if (markerRef.current?.position) {
        const pos = markerRef.current.position as google.maps.LatLngLiteral;
        setTempLat(pos.lat.toFixed(6));
        setTempLng(pos.lng.toFixed(6));
      }
    });

    setTempLat(position.lat.toFixed(6));
    setTempLng(position.lng.toFixed(6));
  };

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const position = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      };
      updateMarker(position);
    }
  };

  const handleSearch = async () => {
    if (!searchAddress.trim() || !mapRef.current) return;

    setIsSearching(true);
    try {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: searchAddress }, (results, status) => {
        if (status === "OK" && results && results[0]) {
          const location = results[0].geometry.location;
          const position = {
            lat: location.lat(),
            lng: location.lng(),
          };
          mapRef.current?.setCenter(position);
          mapRef.current?.setZoom(15);
          updateMarker(position);
        } else {
          console.error("Geocode failed:", status);
        }
        setIsSearching(false);
      });
    } catch (error) {
      console.error("Search error:", error);
      setIsSearching(false);
    }
  };

  const handleConfirm = () => {
    onLocationChange(tempLat, tempLng);
    setIsOpen(false);
  };

  const handleClear = () => {
    onLocationChange("", "");
    setTempLat("");
    setTempLng("");
    if (markerRef.current) {
      markerRef.current.map = null;
      markerRef.current = null;
    }
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setTempLat(latitude);
      setTempLng(longitude);
    }
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          if (mapRef.current) {
            mapRef.current.setCenter(pos);
            mapRef.current.setZoom(15);
          }
          updateMarker(pos);
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="w-full gap-2">
          <MapPin className="h-4 w-4" />
          {latitude && longitude
            ? `${parseFloat(latitude).toFixed(4)}, ${parseFloat(longitude).toFixed(4)}`
            : "Seleccionar ubicación en el mapa"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Seleccionar ubicación
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search bar */}
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="Buscar dirección..."
                value={searchAddress}
                onChange={(e) => setSearchAddress(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={handleSearch}
              disabled={isSearching}
            >
              <Search className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleUseCurrentLocation}
              title="Usar mi ubicación actual"
            >
              <Target className="h-4 w-4" />
            </Button>
          </div>

          {/* Instructions */}
          <p className="text-sm text-muted-foreground">
            Haz clic en el mapa para seleccionar la ubicación, o arrastra el marcador para ajustar la posición.
          </p>

          {/* Map */}
          <div className="rounded-lg overflow-hidden border h-[400px]">
            <MapView
              className="h-full"
              initialCenter={getInitialCenter()}
              initialZoom={latitude && longitude ? 15 : 8}
              onMapReady={(map) => {
                mapRef.current = map;

                // Add click listener
                map.addListener("click", handleMapClick);

                // Add initial marker if coordinates exist
                if (latitude && longitude) {
                  const lat = parseFloat(latitude);
                  const lng = parseFloat(longitude);
                  if (!isNaN(lat) && !isNaN(lng)) {
                    updateMarker({ lat, lng });
                  }
                }
              }}
            />
          </div>

          {/* Coordinates display */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">Latitud</Label>
              <Input
                value={tempLat}
                onChange={(e) => setTempLat(e.target.value)}
                placeholder="-34.9011"
                className="font-mono text-sm"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Longitud</Label>
              <Input
                value={tempLng}
                onChange={(e) => setTempLng(e.target.value)}
                placeholder="-56.1645"
                className="font-mono text-sm"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2 sm:gap-0">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClear}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Limpiar
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={!tempLat || !tempLng}
            className="gap-2"
          >
            <MapPin className="h-4 w-4" />
            Confirmar ubicación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
