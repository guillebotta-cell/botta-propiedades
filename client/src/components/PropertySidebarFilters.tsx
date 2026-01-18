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
import { X, SlidersHorizontal, MapPin, DollarSign, Bed, Bath, Home, Tag, Building, Square, Mountain, Droplets, Zap, Flame, Wifi, Trees, Waves, TreeDeciduous, Beef, Car, Sparkles, Layers } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { SavedSearchesPanel } from "@/components/SavedSearchesPanel";

export interface PropertyFiltersState {
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  bedrooms?: number;
  bathrooms?: number;
  city?: string;
  neighborhood?: string;
  propertyType?: string;
  status?: string;
  // Floor filter for apartments
  floor?: number;
  // Feature filters
  hasPiscina?: boolean;
  hasJardin?: boolean;
  hasParrillero?: boolean;
  hasGarage?: boolean;
  // Rural filters
  soilType?: string;
  minHectares?: number;
  maxHectares?: number;
  hasWater?: boolean;
  hasElectricity?: boolean;
  hasGas?: boolean;
  hasInternet?: boolean;
  hasSewer?: boolean;
}

interface PropertySidebarFiltersProps {
  filters: PropertyFiltersState;
  onFiltersChange: (filters: PropertyFiltersState) => void;
  onSearch: () => void;
  onClear: () => void;
}

export function PropertySidebarFilters({
  filters,
  onFiltersChange,
  onSearch,
  onClear,
}: PropertySidebarFiltersProps) {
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
    { value: "ph", label: "PH" },
    { value: "garage", label: "Garage" },
    { value: "deposito", label: "Depósito" },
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

  const soilTypes = [
    { value: "agricola", label: "Agrícola" },
    { value: "ganadero", label: "Ganadero" },
    { value: "mixto", label: "Mixto" },
    { value: "forestal", label: "Forestal" },
    { value: "recreativo", label: "Recreativo" },
    { value: "otro", label: "Otro" },
  ];

  // Check if rural property type is selected
  const isRuralType = filters.propertyType === "chacra" || filters.propertyType === "terreno";

  const handleInputChange = (field: keyof PropertyFiltersState, value: any) => {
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
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 h-fit sticky top-4">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-[#2E3376]" />
            <h3 className="text-lg font-semibold text-[#2E3376]">Filtros</h3>
            {activeFiltersCount > 0 && (
              <span className="px-2 py-0.5 text-xs bg-[#FFE600] text-[#2E3376] rounded-full font-semibold">
                {activeFiltersCount}
              </span>
            )}
          </div>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="text-gray-500 hover:text-red-500 h-8 px-2"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Location */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-[#2E3376] flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Ubicación
          </h4>
          
          <div className="space-y-2">
            <Label className="text-xs text-gray-500">Ciudad</Label>
            <div className="flex flex-wrap gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleInputChange("city", undefined)}
                className={`text-xs h-7 px-2 ${!filters.city ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
              >
                Todas
              </Button>
              {cities.filter(city => city && city.trim() !== '').map((city) => (
                <Button
                  key={city}
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange("city", city)}
                  className={`text-xs h-7 px-2 ${filters.city === city ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                >
                  {city}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-gray-500">Barrio</Label>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleInputChange("neighborhood", undefined)}
                className={`text-xs h-7 px-2 ${!filters.neighborhood ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
              >
                Todos
              </Button>
              {neighborhoods.filter(n => n && n.trim() !== '').map((neighborhood) => (
                <Button
                  key={neighborhood}
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange("neighborhood", neighborhood)}
                  className={`text-xs h-7 px-2 ${filters.neighborhood === neighborhood ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                >
                  {neighborhood}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <Separator />

        {/* Property Type & Status */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-[#2E3376] flex items-center gap-2">
            <Home className="h-4 w-4" />
            Tipo y Estado
          </h4>
          
          <div className="space-y-2">
            <Label className="text-xs text-gray-500">Tipo de propiedad</Label>
            <div className="flex flex-wrap gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleInputChange("propertyType", undefined)}
                className={`text-xs h-7 px-2 ${!filters.propertyType ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
              >
                Todos
              </Button>
              {propertyTypes.map((type) => (
                <Button
                  key={type.value}
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange("propertyType", type.value)}
                  className={`text-xs h-7 px-2 ${filters.propertyType === type.value ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-gray-500">Estado</Label>
            <div className="flex flex-wrap gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleInputChange("status", undefined)}
                className={`text-xs h-7 px-2 ${!filters.status ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
              >
                Todos
              </Button>
              {statuses.map((status) => (
                <Button
                  key={status.value}
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange("status", status.value)}
                  className={`text-xs h-7 px-2 ${filters.status === status.value ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                >
                  {status.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <Separator />

        {/* Rooms */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-[#2E3376] flex items-center gap-2">
            <Bed className="h-4 w-4" />
            Habitaciones
          </h4>
          
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Dormitorios</Label>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange("bedrooms", undefined)}
                  className={`text-xs h-7 px-2 ${!filters.bedrooms ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                >
                  Todos
                </Button>
                {bedroomOptions.map((num) => (
                  <Button
                    key={num}
                    variant="outline"
                    size="sm"
                    onClick={() => handleInputChange("bedrooms", num)}
                    className={`text-xs h-7 px-2 ${filters.bedrooms === num ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                  >
                    {num}+
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Baños</Label>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange("bathrooms", undefined)}
                  className={`text-xs h-7 px-2 ${!filters.bathrooms ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                >
                  Todos
                </Button>
                {bathroomOptions.map((num) => (
                  <Button
                    key={num}
                    variant="outline"
                    size="sm"
                    onClick={() => handleInputChange("bathrooms", num)}
                    className={`text-xs h-7 px-2 ${filters.bathrooms === num ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                  >
                    {num}+
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Floor filter - Only show for apartments */}
        {filters.propertyType === "apartamento" && (
          <>
            <Separator />
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-[#2E3376] flex items-center gap-2">
                <Layers className="h-4 w-4" />
                Piso
              </h4>
              
              <div className="flex flex-wrap gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange("floor", undefined)}
                  className={`text-xs h-7 px-2 ${!filters.floor ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                >
                  Todos
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange("floor", 0)}
                  className={`text-xs h-7 px-2 ${filters.floor === 0 ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                >
                  PB
                </Button>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <Button
                    key={num}
                    variant="outline"
                    size="sm"
                    onClick={() => handleInputChange("floor", num)}
                    className={`text-xs h-7 px-2 ${filters.floor === num ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                  >
                    {num}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange("floor", 11)}
                  className={`text-xs h-7 px-2 ${filters.floor === 11 ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold" : "hover:bg-gray-50"}`}
                >
                  10+
                </Button>
              </div>
            </div>
          </>
        )}

        <Separator />

        {/* Area */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-[#2E3376] flex items-center gap-2">
            <Square className="h-4 w-4" />
            Área (m²)
          </h4>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Mínimo</Label>
              <Input
                type="number"
                placeholder="0"
                value={filters.minArea || ""}
                onChange={(e) =>
                  handleInputChange(
                    "minArea",
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                className="h-9 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Máximo</Label>
              <Input
                type="number"
                placeholder="Sin límite"
                value={filters.maxArea || ""}
                onChange={(e) =>
                  handleInputChange(
                    "maxArea",
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                className="h-9 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]"
              />
            </div>
          </div>

          {/* Quick area buttons */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "<50", min: 0, max: 50 },
              { label: "50-100", min: 50, max: 100 },
              { label: "100-200", min: 100, max: 200 },
              { label: ">200", min: 200, max: undefined },
            ].map((range, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => {
                  onFiltersChange({
                    ...filters,
                    minArea: range.min,
                    maxArea: range.max,
                  });
                }}
                className={`text-xs h-7 px-2 ${
                  filters.minArea === range.min && filters.maxArea === range.max
                    ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold"
                    : "hover:bg-gray-50"
                }`}
              >
                {range.label}
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Price */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-[#2E3376] flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            {filters.status === "alquiler" || filters.status === "alquiler_temporal" 
              ? "Precio Mensual (USD)" 
              : "Precio (USD)"}
          </h4>
          
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Mínimo</Label>
              <Input
                type="number"
                placeholder="0"
                value={filters.minPrice || ""}
                onChange={(e) =>
                  handleInputChange(
                    "minPrice",
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                className="h-9 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Máximo</Label>
              <Input
                type="number"
                placeholder="Sin límite"
                value={filters.maxPrice || ""}
                onChange={(e) =>
                  handleInputChange(
                    "maxPrice",
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                className="h-9 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]"
              />
            </div>

            {/* Quick price buttons - Different ranges for rent vs sale */}
            {filters.status === "alquiler" || filters.status === "alquiler_temporal" ? (
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "<$500", min: 0, max: 500 },
                  { label: "$500-1K", min: 500, max: 1000 },
                  { label: "$1K-2K", min: 1000, max: 2000 },
                  { label: "$2K-3K", min: 2000, max: 3000 },
                  { label: "$3K-5K", min: 3000, max: 5000 },
                  { label: ">$5K", min: 5000, max: undefined },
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
                    className={`text-xs h-7 px-2 ${
                      filters.minPrice === range.min && filters.maxPrice === range.max
                        ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    {range.label}
                  </Button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "<100K", min: 0, max: 100000 },
                  { label: "100-200K", min: 100000, max: 200000 },
                  { label: "200-500K", min: 200000, max: 500000 },
                  { label: ">500K", min: 500000, max: undefined },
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
                    className={`text-xs h-7 px-2 ${
                      filters.minPrice === range.min && filters.maxPrice === range.max
                        ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    {range.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Features Filter */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-[#2E3376] flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Características
          </h4>
          
          <div className="flex flex-wrap gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleInputChange("hasPiscina", filters.hasPiscina ? undefined : true)}
              className={`text-xs h-8 px-3 gap-1.5 ${
                filters.hasPiscina
                  ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold"
                  : "hover:bg-gray-50"
              }`}
            >
              <Waves className="h-3.5 w-3.5" />
              Piscina
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleInputChange("hasJardin", filters.hasJardin ? undefined : true)}
              className={`text-xs h-8 px-3 gap-1.5 ${
                filters.hasJardin
                  ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold"
                  : "hover:bg-gray-50"
              }`}
            >
              <TreeDeciduous className="h-3.5 w-3.5" />
              Jardín
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleInputChange("hasParrillero", filters.hasParrillero ? undefined : true)}
              className={`text-xs h-8 px-3 gap-1.5 ${
                filters.hasParrillero
                  ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold"
                  : "hover:bg-gray-50"
              }`}
            >
              <Beef className="h-3.5 w-3.5" />
              Parrillero
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleInputChange("hasGarage", filters.hasGarage ? undefined : true)}
              className={`text-xs h-8 px-3 gap-1.5 ${
                filters.hasGarage
                  ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold"
                  : "hover:bg-gray-50"
              }`}
            >
              <Car className="h-3.5 w-3.5" />
              Garage
            </Button>
          </div>
        </div>

        <Separator />

        {/* Rural Filters - Only show when chacra or terreno is selected */}
        {isRuralType && (
          <>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-[#2E3376] flex items-center gap-2">
                <Trees className="h-4 w-4" />
                Características Rurales
              </h4>
              
              {/* Hectares */}
              <div className="space-y-2">
                <Label className="text-xs text-gray-500 flex items-center gap-1">
                  <Mountain className="h-3 w-3" />
                  Hectáreas
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="Mín"
                    value={filters.minHectares || ""}
                    onChange={(e) =>
                      handleInputChange(
                        "minHectares",
                        e.target.value ? parseFloat(e.target.value) : undefined
                      )
                    }
                    className="h-9 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]"
                  />
                  <Input
                    type="number"
                    placeholder="Máx"
                    value={filters.maxHectares || ""}
                    onChange={(e) =>
                      handleInputChange(
                        "maxHectares",
                        e.target.value ? parseFloat(e.target.value) : undefined
                      )
                    }
                    className="h-9 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]"
                  />
                </div>
                {/* Quick hectares buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "<5", min: 0, max: 5 },
                    { label: "5-20", min: 5, max: 20 },
                    { label: "20-50", min: 20, max: 50 },
                    { label: ">50", min: 50, max: undefined },
                  ].map((range, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        onFiltersChange({
                          ...filters,
                          minHectares: range.min,
                          maxHectares: range.max,
                        });
                      }}
                      className={`text-xs h-7 px-2 ${
                        filters.minHectares === range.min && filters.maxHectares === range.max
                          ? "bg-[#FFE600] border-[#FFE600] text-[#2E3376] font-semibold"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      {range.label} ha
                    </Button>
                  ))}
                </div>
              </div>

              {/* Soil Type */}
              <div className="space-y-2">
                <Label className="text-xs text-gray-500">Tipo de suelo</Label>
                <Select
                  value={filters.soilType || "all"}
                  onValueChange={(v) =>
                    handleInputChange("soilType", v === "all" ? undefined : v)
                  }
                >
                  <SelectTrigger className="h-9 border-gray-200 focus:border-[#2E3376] focus:ring-[#2E3376]">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los tipos</SelectItem>
                    {soilTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Services */}
              <div className="space-y-2">
                <Label className="text-xs text-gray-500">Servicios disponibles</Label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Agua</span>
                    </div>
                    <Switch
                      checked={filters.hasWater || false}
                      onCheckedChange={(checked) =>
                        handleInputChange("hasWater", checked || undefined)
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm">Electricidad</span>
                    </div>
                    <Switch
                      checked={filters.hasElectricity || false}
                      onCheckedChange={(checked) =>
                        handleInputChange("hasElectricity", checked || undefined)
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Flame className="h-4 w-4 text-orange-500" />
                      <span className="text-sm">Gas</span>
                    </div>
                    <Switch
                      checked={filters.hasGas || false}
                      onCheckedChange={(checked) =>
                        handleInputChange("hasGas", checked || undefined)
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wifi className="h-4 w-4 text-purple-500" />
                      <span className="text-sm">Internet</span>
                    </div>
                    <Switch
                      checked={filters.hasInternet || false}
                      onCheckedChange={(checked) =>
                        handleInputChange("hasInternet", checked || undefined)
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            <Separator />
          </>
        )}

        {/* Saved Searches */}
        <SavedSearchesPanel
          currentFilters={filters}
          onApplySearch={(savedFilters) => onFiltersChange(savedFilters)}
        />
      </div>

    </div>
  );
}
