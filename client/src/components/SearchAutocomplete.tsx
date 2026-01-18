import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Building2, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation as useWouterLocation } from "wouter";
import { useDebounce } from "@/hooks/useDebounce";

interface SearchAutocompleteProps {
  className?: string;
  inputClassName?: string;
  onSearch?: () => void;
}

export function SearchAutocomplete({ 
  className = "", 
  inputClassName = "",
  onSearch 
}: SearchAutocompleteProps) {
  const [, navigate] = useWouterLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce search query to avoid too many API calls
  const debouncedQuery = useDebounce(searchQuery, 300);

  // Fetch suggestions
  const { data: suggestions, isLoading } = trpc.properties.getSearchSuggestions.useQuery(
    { query: debouncedQuery },
    { 
      enabled: debouncedQuery.length >= 2,
      staleTime: 30000, // Cache for 30 seconds
    }
  );

  // Combine suggestions into a single list
  const allSuggestions = [
    ...(suggestions?.cities || []).map(city => ({
      id: `city-${city.id}`,
      name: city.name,
      type: 'city' as const,
      subtitle: 'Ciudad',
      propertyCount: city.propertyCount || 0,
      forSale: city.forSale || 0,
      forRent: city.forRent || 0,
      forTempRent: city.forTempRent || 0,
      forProject: city.forProject || 0,
    })),
    ...(suggestions?.neighborhoods || []).map(neighborhood => ({
      id: `neighborhood-${neighborhood.id}`,
      name: neighborhood.name,
      type: 'neighborhood' as const,
      subtitle: neighborhood.cityName,
      propertyCount: neighborhood.propertyCount || 0,
      forSale: neighborhood.forSale || 0,
      forRent: neighborhood.forRent || 0,
      forTempRent: neighborhood.forTempRent || 0,
      forProject: neighborhood.forProject || 0,
    })),
  ];

  // Helper function to build operation breakdown text
  const getOperationBreakdown = (suggestion: typeof allSuggestions[0]) => {
    const parts: string[] = [];
    if (suggestion.forSale > 0) parts.push(`${suggestion.forSale} venta`);
    if (suggestion.forRent > 0) parts.push(`${suggestion.forRent} alquiler`);
    if (suggestion.forTempRent > 0) parts.push(`${suggestion.forTempRent} temporal`);
    if (suggestion.forProject > 0) parts.push(`${suggestion.forProject} proyecto`);
    return parts.join(' · ');
  };

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Reset selected index when suggestions change
  useEffect(() => {
    setSelectedIndex(-1);
  }, [allSuggestions.length]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!showSuggestions || allSuggestions.length === 0) {
      if (e.key === "Enter") {
        handleSearch();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < allSuggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : allSuggestions.length - 1
        );
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < allSuggestions.length) {
          handleSelectSuggestion(allSuggestions[selectedIndex]);
        } else {
          handleSearch();
        }
        break;
      case "Escape":
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  }, [showSuggestions, allSuggestions, selectedIndex]);

  // Handle search submission
  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/properties?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setShowSuggestions(false);
      onSearch?.();
    }
  };

  // Handle suggestion selection
  const handleSelectSuggestion = (suggestion: typeof allSuggestions[0]) => {
    if (suggestion.type === 'city') {
      navigate(`/properties?city=${encodeURIComponent(suggestion.name)}`);
    } else {
      navigate(`/properties?neighborhood=${encodeURIComponent(suggestion.name)}`);
    }
    setSearchQuery("");
    setShowSuggestions(false);
    onSearch?.();
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="w-full">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <Input
            ref={inputRef}
            type="text"
            placeholder="Buscar por Título, Ciudad, Barrio, Dirección, etc"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            className={`pl-10 pr-4 h-10 bg-white/90 border-gray-300 focus:bg-white focus:border-gray-400 placeholder:text-gray-500 ${inputClassName}`}
            autoComplete="off"
          />
          {isLoading && debouncedQuery.length >= 2 && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 animate-spin" />
          )}
        </div>
      </form>

      {/* Suggestions dropdown */}
      {showSuggestions && searchQuery.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-50 max-h-80 overflow-y-auto">
          {isLoading ? (
            <div className="px-4 py-3 text-sm text-gray-500 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Buscando...
            </div>
          ) : allSuggestions.length > 0 ? (
            <ul className="py-1">
              {allSuggestions.map((suggestion, index) => (
                <li key={suggestion.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className={`w-full px-4 py-2.5 text-left flex items-center gap-3 transition-colors ${
                      index === selectedIndex 
                        ? 'bg-[#FFE600] text-[#2E3376]' 
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {suggestion.type === 'city' ? (
                      <Building2 className="h-4 w-4 text-[#2E3376] flex-shrink-0" />
                    ) : (
                      <MapPin className="h-4 w-4 text-[#4A54A8] flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {suggestion.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {suggestion.subtitle}
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      {suggestion.propertyCount > 0 ? (
                        <div className="flex flex-col items-end gap-0.5">
                          <span className="text-xs font-medium text-[#2E3376]">
                            {suggestion.propertyCount} {suggestion.propertyCount === 1 ? 'propiedad' : 'propiedades'}
                          </span>
                          <span className="text-[10px] text-gray-500">
                            {getOperationBreakdown(suggestion)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-400">
                          0 propiedades
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : debouncedQuery.length >= 2 ? (
            <div className="px-4 py-3 text-sm text-gray-500">
              No se encontraron sugerencias para "{searchQuery}"
            </div>
          ) : null}

          {/* Search all option */}
          {searchQuery.trim() && (
            <div className="border-t border-gray-100">
              <button
                type="button"
                onClick={handleSearch}
                className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-gray-50 transition-colors"
              >
                <Search className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <span className="text-sm text-gray-600">
                  Buscar "<span className="font-medium text-gray-900">{searchQuery}</span>" en todas las propiedades
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
