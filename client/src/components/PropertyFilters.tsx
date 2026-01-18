import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X, SlidersHorizontal, MapPin, DollarSign, Bed, Bath, Home, Tag, Building } from "lucide-react";

export interface PropertyFiltersState {
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  city?: string;
  neighborhood?: string;
  propertyType?: string;
  status?: string;
}

interface PropertyFiltersProps {
  filters: PropertyFiltersState;
  onFiltersChange: (filters: PropertyFiltersState) => void;
  onSearch: () => void;
  onClear: () => void;
}

export function PropertyFilters({
  filters,
  onFiltersChange,
  onSearch,
  onClear,
}: PropertyFiltersProps) {
  const { data: cities = [] } = trpc.properties.getCities.useQuery();
  const { data: neighborhoods = [] } = trpc.properties.getNeighborhoods.useQuery(
    { city: filters.city },
    { enabled: true }
  );

  const propertyTypes = [
    { value: "casa", label: "Casa" },
    { value: "apartamento", label: "Apartamento" },
    { value: "terreno", label: "Terreno" },
    { value: "chacra", label: "Chacra" },
    { value: "comercial", label: "Comercial" },
    { value: "oficina", label: "Oficina" },
  ];

  const statuses = [
    { value: "venta", label: "Venta" },
    { value: "alquiler", label: "Alquiler" },
    { value: "alquiler_temporal", label: "Alquiler Temporal" },
    { value: "proyecto", label: "Proyecto" },
    { value: "vendido", label: "Vendido" },
    { value: "alquilado", label: "Alquilado" },
  ];

  const bedroomOptions = [1, 2, 3, 4, 5];
  const bathroomOptions = [1, 2, 3, 4];

  const handleInputChange = (field: keyof PropertyFiltersState, value: any) => {
    // Si cambia la ciudad, limpiar el barrio seleccionado
    if (field === "city") {
      onFiltersChange({ ...filters, [field]: value, neighborhood: undefined });
    } else {
      onFiltersChange({ ...filters, [field]: value });
    }
  };

  const hasActiveFilters = Object.values(filters).some(
    (v) => v !== undefined && v !== ""
  );

  const activeFiltersCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== ""
  ).length;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-[#2E3376]" />
          <h3 className="text-lg font-semibold text-[#2E3376]">Filtrar Propiedades</h3>
          {activeFiltersCount > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs bg-[#FFE600] text-[#2E3376] rounded-full font-semibold">
              {activeFiltersCount} activos
            </span>
          )}
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="text-gray-500 hover:text-red-500"
          >
            <X className="h-4 w-4 mr-1" />
            Limpiar
          </Button>
        )}
      </div>

      {/* Search bar */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            placeholder="Buscar por título, dirección, ciudad..."
            value={filters.query || ""}
            onChange={(e) => handleInputChange("query", e.target.value)}
            className="pl-11 h-12 text-base border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]"
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
          />
        </div>
        <Button 
          onClick={onSearch}
          className="h-12 px-6 bg-[#2E3376] hover:bg-[#1e2255] text-white font-semibold"
        >
          <Search className="h-5 w-5 mr-2" />
          Buscar
        </Button>
      </div>

      {/* Filters Grid - Primera fila: Ubicación */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Location/City */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <MapPin className="h-4 w-4 text-[#2E3376]" />
            Ciudad
          </Label>
          <Select
            value={filters.city || "all"}
            onValueChange={(v) =>
              handleInputChange("city", v === "all" ? undefined : v)
            }
          >
            <SelectTrigger className="h-11 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]">
              <SelectValue placeholder="Todas las ciudades" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las ciudades</SelectItem>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Neighborhood/Barrio */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Building className="h-4 w-4 text-[#2E3376]" />
            Barrio
          </Label>
          <Select
            value={filters.neighborhood || "all"}
            onValueChange={(v) =>
              handleInputChange("neighborhood", v === "all" ? undefined : v)
            }
          >
            <SelectTrigger className="h-11 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]">
              <SelectValue placeholder="Todos los barrios" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los barrios</SelectItem>
              {neighborhoods.map((neighborhood) => (
                <SelectItem key={neighborhood} value={neighborhood}>
                  {neighborhood}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Property Type */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Home className="h-4 w-4 text-[#2E3376]" />
            Tipo
          </Label>
          <Select
            value={filters.propertyType || "all"}
            onValueChange={(v) =>
              handleInputChange("propertyType", v === "all" ? undefined : v)
            }
          >
            <SelectTrigger className="h-11 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]">
              <SelectValue placeholder="Todos los tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tipos</SelectItem>
              {propertyTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Tag className="h-4 w-4 text-[#2E3376]" />
            Estado
          </Label>
          <Select
            value={filters.status || "all"}
            onValueChange={(v) =>
              handleInputChange("status", v === "all" ? undefined : v)
            }
          >
            <SelectTrigger className="h-11 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {statuses.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Bedrooms */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Bed className="h-4 w-4 text-[#2E3376]" />
            Dormitorios
          </Label>
          <Select
            value={filters.bedrooms?.toString() || "any"}
            onValueChange={(v) =>
              handleInputChange("bedrooms", v === "any" ? undefined : parseInt(v))
            }
          >
            <SelectTrigger className="h-11 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]">
              <SelectValue placeholder="Cualquiera" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Cualquiera</SelectItem>
              {bedroomOptions.map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num}+ dormitorios
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Price Range Row */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <Label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
          <DollarSign className="h-4 w-4 text-[#2E3376]" />
          Rango de Precio (USD)
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Min Price */}
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">USD</span>
            <Input
              type="number"
              placeholder="Mínimo"
              value={filters.minPrice || ""}
              onChange={(e) =>
                handleInputChange(
                  "minPrice",
                  e.target.value ? parseInt(e.target.value) : undefined
                )
              }
              className="pl-12 h-11 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]"
            />
          </div>

          {/* Max Price */}
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">USD</span>
            <Input
              type="number"
              placeholder="Máximo"
              value={filters.maxPrice || ""}
              onChange={(e) =>
                handleInputChange(
                  "maxPrice",
                  e.target.value ? parseInt(e.target.value) : undefined
                )
              }
              className="pl-12 h-11 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]"
            />
          </div>

          {/* Bathrooms */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Bath className="h-4 w-4 text-[#2E3376]" />
              <span>Baños</span>
            </div>
            <Select
              value={filters.bathrooms?.toString() || "any"}
              onValueChange={(v) =>
                handleInputChange("bathrooms", v === "any" ? undefined : parseInt(v))
              }
            >
              <SelectTrigger className="h-11 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]">
                <SelectValue placeholder="Cualquiera" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Cualquiera</SelectItem>
                {bathroomOptions.map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    {num}+ baños
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Apply Filters Button - Mobile */}
          <div className="sm:hidden">
            <Button 
              onClick={onSearch}
              className="w-full h-11 bg-[#2E3376] hover:bg-[#1e2255] text-white font-semibold"
            >
              Aplicar Filtros
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Price Filters */}
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="text-sm text-gray-500 mr-2">Rangos rápidos:</span>
        {[
          { label: "Hasta $100K", min: 0, max: 100000 },
          { label: "$100K - $200K", min: 100000, max: 200000 },
          { label: "$200K - $500K", min: 200000, max: 500000 },
          { label: "Más de $500K", min: 500000, max: undefined },
        ].map((range, idx) => (
          <Button
            key={idx}
            variant="outline"
            size="sm"
            onClick={() => {
              onFiltersChange({
                ...filters,
                minPrice: range.min,
                maxPrice: range.max,
              });
            }}
            className={`text-xs ${
              filters.minPrice === range.min && filters.maxPrice === range.max
                ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold"
                : "hover:bg-gray-50"
            }`}
          >
            {range.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
