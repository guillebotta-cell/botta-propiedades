import { useState, useEffect, useMemo } from "react";
import { useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PropertyCard } from "@/components/PropertyCard";
import {
  PropertySidebarFilters,
  PropertyFiltersState,
} from "@/components/PropertySidebarFilters";
import { AISearchBox } from "@/components/AISearchBox";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, LayoutGrid, List, Loader2, Sparkles, Filter, X, ChevronLeft, ChevronRight } from "lucide-react";
import { PropertyTypeButtons } from "@/components/PropertyTypeButtons";
import { Link } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

// Función para obtener el label del tipo de propiedad en plural
const getPropertyTypeLabel = (propertyType: string | undefined): string => {
  if (!propertyType) return "propiedades";
  
  const labels: Record<string, string> = {
    casa: "Casas",
    apartamento: "Apartamentos",
    terreno: "Terrenos",
    chacra: "Chacras",
    comercial: "Locales Comerciales",
    oficina: "Oficinas",
    ph: "Propiedades Horizontales",
    edificio: "Edificios",
    garage: "Garajes",
    deposito: "Depósitos",
  };
  
  return labels[propertyType] || "propiedades";
};

// Función para obtener el label del estado
const getStatusLabel = (status: string | undefined): string => {
  if (!status) return "";
  
  const labels: Record<string, string> = {
    venta: "en Venta",
    alquiler: "en Alquiler",
    alquiler_temporal: "en Alquiler Temporal",
    proyecto: "en Proyecto",
    vendido: "Vendidas",
    alquilado: "Alquiladas",
  };
  
  return labels[status] || "";
};

// Función para generar el texto dinámico de resultados
const getResultsText = (count: number, filters: PropertyFiltersState): string => {
  const parts: string[] = [];
  
  // Tipo de propiedad
  const typeLabel = getPropertyTypeLabel(filters.propertyType);
  parts.push(`${count} ${typeLabel}`);
  
  // Estado (solo si no es vendido/alquilado que ya tiene forma verbal)
  if (filters.status) {
    const statusLabel = getStatusLabel(filters.status);
    if (statusLabel) {
      parts.push(statusLabel);
    }
  }
  
  // Ubicación (barrio tiene prioridad sobre ciudad)
  if (filters.neighborhood) {
    parts.push(`en ${filters.neighborhood}`);
  } else if (filters.city) {
    parts.push(`en ${filters.city}`);
  }
  
  return parts.join(" ");
};

export default function Properties() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);

  const [filters, setFilters] = useState<PropertyFiltersState>({
    propertyType: searchParams.get("propertyType") || undefined,
    status: searchParams.get("status") || undefined,
    city: searchParams.get("city") || undefined,
    neighborhood: searchParams.get("neighborhood") || undefined,
    minPrice: searchParams.get("minPrice")
      ? parseInt(searchParams.get("minPrice")!)
      : undefined,
    maxPrice: searchParams.get("maxPrice")
      ? parseInt(searchParams.get("maxPrice")!)
      : undefined,
    bedrooms: searchParams.get("bedrooms")
      ? parseInt(searchParams.get("bedrooms")!)
      : undefined,
    bathrooms: searchParams.get("bathrooms")
      ? parseInt(searchParams.get("bathrooms")!)
      : undefined,
  });

  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchMode, setSearchMode] = useState<"filters" | "ai">("filters");
  const [aiProperties, setAiProperties] = useState<any[]>([]);
  const [aiResult, setAiResult] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  // Actualizar filtros cuando cambia la URL (navegación por menú)
  useEffect(() => {
    const newFilters: PropertyFiltersState = {
      propertyType: searchParams.get("propertyType") || undefined,
      status: searchParams.get("status") || undefined,
      city: searchParams.get("city") || undefined,
      neighborhood: searchParams.get("neighborhood") || undefined,
      minPrice: searchParams.get("minPrice")
        ? parseInt(searchParams.get("minPrice")!)
        : undefined,
      maxPrice: searchParams.get("maxPrice")
        ? parseInt(searchParams.get("maxPrice")!)
        : undefined,
      bedrooms: searchParams.get("bedrooms")
        ? parseInt(searchParams.get("bedrooms")!)
        : undefined,
      bathrooms: searchParams.get("bathrooms")
        ? parseInt(searchParams.get("bathrooms")!)
        : undefined,
    };
    setFilters(newFilters);
  }, [searchString]);


  const { data: properties = [], isLoading, refetch } =
    trpc.properties.filter.useQuery(filters);

  const recordSearchMutation = trpc.searchHistory.record.useMutation();

  const handleSearch = () => {
    refetch();
    // Record search in history
    recordSearchMutation.mutate({
      filters: filters,
      resultsCount: properties.length,
    });

    // Update URL with filters
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    });
    window.history.replaceState(null, "", `?${params.toString()}`);
  };

  const handleClear = () => {
    setFilters({});
    window.history.replaceState(null, "", window.location.pathname);
  };

  // Sort properties
  const displayProperties = searchMode === "ai" && aiProperties.length > 0 ? aiProperties : properties;

  const sortedProperties = [...displayProperties].sort((a, b) => {
    switch (sortBy) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "newest":
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "oldest":
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      default:
        return 0;
    }
  });

  // Pagination logic
  const totalPages = Math.ceil(sortedProperties.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedProperties = sortedProperties.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      {/* Property Types - Botones circulares con imágenes */}
      <section className="py-6 md:py-8 bg-gradient-to-b from-[#2E3376] to-[#1a1f4a]">
        <div className="container">
          <div className="text-center mb-4">
            <h2 className="text-base md:text-lg font-semibold text-white mb-1">Filtrar por tipo de propiedad</h2>
            <p className="text-white/70 text-xs md:text-sm">Selecciona una categoría</p>
          </div>
          <PropertyTypeButtons selectedType={filters.propertyType || ""} asLinks={true} />
        </div>
      </section>

      <main className="flex-1">
        <div className="container py-6">
          {/* Page header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-[#2E3376]">
              {filters.propertyType ? getPropertyTypeLabel(filters.propertyType) : "Propiedades"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {filters.propertyType 
                ? `Explora nuestra selección de ${getPropertyTypeLabel(filters.propertyType).toLowerCase()} disponibles`
                : "Explora nuestra selección de propiedades disponibles"
              }
            </p>
          </div>

          {/* Main layout with sidebar */}
          <div className="flex gap-6">
            {/* Left Sidebar - Filters (Desktop) */}
            <aside className="hidden lg:block w-72 flex-shrink-0">
              <PropertySidebarFilters
                filters={filters}
                onFiltersChange={setFilters}
                onSearch={handleSearch}
                onClear={handleClear}
              />
            </aside>

            {/* Main content area */}
            <div className="flex-1 min-w-0">
              {/* Search mode tabs */}
              <div className="flex items-center gap-4 mb-6">
                <Tabs value={searchMode} onValueChange={(v) => setSearchMode(v as "filters" | "ai")} className="flex-1">
                  <TabsList className="grid w-full max-w-xs grid-cols-2">
                    <TabsTrigger value="filters" className="gap-2 data-[state=active]:bg-[#2E3376] data-[state=active]:text-white">
                      <Filter className="h-4 w-4" />
                      Resultados
                    </TabsTrigger>
                    <TabsTrigger value="ai" className="gap-2 data-[state=active]:bg-[#2E3376] data-[state=active]:text-white">
                      <Sparkles className="h-4 w-4" />
                      Buscar con IA
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {/* AI Search Box (when AI mode is active) */}
              {searchMode === "ai" && (
                <div className="mb-6 bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                  <AISearchBox
                    onSearch={(properties, result) => {
                      setAiProperties(properties);
                      setAiResult(result);
                    }}
                  />
                </div>
              )}

              {/* Results header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <p className="text-muted-foreground">
                    {isLoading
                      ? "Buscando..."
                      : getResultsText(sortedProperties.length, filters)}
                  </p>
                  {Object.values(filters).some((v) => v !== undefined && v !== "") && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleClear}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200 hover:border-red-300"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Limpiar filtros
                    </Button>
                  )}
                </div>

                {/* Active filter badges */}
                {Object.entries(filters).some(([_, v]) => v !== undefined && v !== "") && (
                  <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
                    {filters.city && (
                      <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        Ciudad: {filters.city}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-500"
                          onClick={() => setFilters({ ...filters, city: undefined })}
                        />
                      </Badge>
                    )}
                    {filters.neighborhood && (
                      <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        Barrio: {filters.neighborhood}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-500"
                          onClick={() => setFilters({ ...filters, neighborhood: undefined })}
                        />
                      </Badge>
                    )}
                    {filters.propertyType && (
                      <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        Tipo: {filters.propertyType}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-500"
                          onClick={() => setFilters({ ...filters, propertyType: undefined })}
                        />
                      </Badge>
                    )}
                    {filters.status && (
                      <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        Estado: {filters.status}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-500"
                          onClick={() => setFilters({ ...filters, status: undefined })}
                        />
                      </Badge>
                    )}
                    {filters.bedrooms && (
                      <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        Dormitorios: {filters.bedrooms}+
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-500"
                          onClick={() => setFilters({ ...filters, bedrooms: undefined })}
                        />
                      </Badge>
                    )}
                    {filters.bathrooms && (
                      <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        Baños: {filters.bathrooms}+
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-500"
                          onClick={() => setFilters({ ...filters, bathrooms: undefined })}
                        />
                      </Badge>
                    )}
                    {(filters.minArea || filters.maxArea) && (
                      <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        Área: {filters.minArea || 0} - {filters.maxArea || "∞"} m²
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-500"
                          onClick={() => setFilters({ ...filters, minArea: undefined, maxArea: undefined })}
                        />
                      </Badge>
                    )}
                    {(filters.minPrice || filters.maxPrice) && (
                      <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        Precio: ${filters.minPrice?.toLocaleString() || 0} - ${filters.maxPrice?.toLocaleString() || "∞"}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-500"
                          onClick={() => setFilters({ ...filters, minPrice: undefined, maxPrice: undefined })}
                        />
                      </Badge>
                    )}
                  </div>
                )}
              </div>

              {/* Sort and View controls */}
              <div className="flex items-center justify-end gap-4 mb-6">
                  {/* Sort */}
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Ordenar por" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Más recientes</SelectItem>
                      <SelectItem value="oldest">Más antiguos</SelectItem>
                      <SelectItem value="price-asc">Precio: menor a mayor</SelectItem>
                      <SelectItem value="price-desc">Precio: mayor a menor</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* View mode */}
                  <div className="flex border rounded-lg">
                    <Button
                      variant={viewMode === "grid" ? "secondary" : "ghost"}
                      size="icon"
                      onClick={() => setViewMode("grid")}
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "secondary" : "ghost"}
                      size="icon"
                      onClick={() => setViewMode("list")}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
              </div>

              {/* Results */}
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : sortedProperties.length > 0 ? (
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
                      : "space-y-4"
                  }
                >
                  {paginatedProperties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                  <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold">
                    No se encontraron propiedades
                  </h3>
                  <p className="text-muted-foreground mt-2">
                    Intenta ajustar los filtros de búsqueda
                  </p>
                  <Button variant="outline" onClick={handleClear} className="mt-4">
                    Limpiar filtros
                  </Button>
                </div>
              )}

              {/* Pagination */}
              {!isLoading && sortedProperties.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    // Show first page, last page, current page, and pages around current
                    const showPage = 
                      page === 1 || 
                      page === totalPages || 
                      Math.abs(page - currentPage) <= 1;
                    
                    const showEllipsisBefore = page === currentPage - 2 && currentPage > 3;
                    const showEllipsisAfter = page === currentPage + 2 && currentPage < totalPages - 2;
                    
                    if (showEllipsisBefore || showEllipsisAfter) {
                      return <span key={page} className="px-2 text-muted-foreground">...</span>;
                    }
                    
                    if (!showPage) return null;
                    
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="icon"
                        onClick={() => setCurrentPage(page)}
                        className="w-10 h-10"
                      >
                        {page}
                      </Button>
                    );
                  })}
                  
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  
                  <span className="ml-4 text-sm text-muted-foreground">
                    Página {currentPage} de {totalPages}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
