import { useState, useCallback, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Search,
  Loader2,
  X,
  Home,
  DollarSign,
  Bed,
  Bath,
  MapPin,
  Maximize,
  Tag,
  Mic,
  MicOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";

interface AISearchBoxProps {
  onSearch: (properties: any[], aiResult: any) => void;
  className?: string;
}

export function AISearchBox({ onSearch, className }: AISearchBoxProps) {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Voice recognition hook
  const {
    isListening,
    isSupported: isVoiceSupported,
    transcript,
    interimTranscript,
    error: voiceError,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceRecognition({
    language: "es-ES",
    continuous: false,
    interimResults: true,
    onResult: (text, isFinal) => {
      if (isFinal) {
        setQuery((prev) => prev + text);
      }
    },
    onError: (error) => {
      toast.error(error);
    },
    onEnd: () => {
      // Auto-search after voice input ends if we have a query
      if (transcript && transcript.length >= 3) {
        // Small delay to ensure state is updated
        setTimeout(() => {
          handleSearch();
        }, 100);
      }
    },
  });

  // Update query with transcript
  useEffect(() => {
    if (transcript) {
      setQuery(transcript);
    }
  }, [transcript]);

  const aiSearchQuery = trpc.properties.aiSearch.useQuery(
    { query },
    {
      enabled: false,
      retry: false,
    }
  );

  const handleSearch = useCallback(async () => {
    if (!query.trim() || query.length < 3) return;

    setIsSearching(true);
    setShowFilters(false);

    try {
      const result = await aiSearchQuery.refetch();
      if (result.data) {
        setLastResult(result.data.aiResult);
        setShowFilters(true);
        onSearch(result.data.properties, result.data.aiResult);
      }
    } catch (error) {
      console.error("AI Search error:", error);
    } finally {
      setIsSearching(false);
    }
  }, [query, aiSearchQuery, onSearch]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isSearching) {
      handleSearch();
    }
  };

  const clearSearch = () => {
    setQuery("");
    setLastResult(null);
    setShowFilters(false);
    resetTranscript();
  };

  const toggleVoiceRecognition = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      setQuery("");
      startListening();
      toast.info("Escuchando... Habla ahora", {
        description: "Di lo que buscas, por ejemplo: 'casa con 3 dormitorios en Carrasco'",
        duration: 3000,
      });
    }
  };

  const getFilterBadges = () => {
    if (!lastResult?.filters) return [];

    const badges: { icon: React.ReactNode; label: string; value: string }[] = [];
    const filters = lastResult.filters;

    if (filters.propertyType) {
      const typeLabels: Record<string, string> = {
        casa: "Casa",
        apartamento: "Apartamento",
        terreno: "Terreno",
        comercial: "Comercial",
        oficina: "Oficina",
      };
      badges.push({
        icon: <Home className="h-3 w-3" />,
        label: "Tipo",
        value: typeLabels[filters.propertyType] || filters.propertyType,
      });
    }

    if (filters.status) {
      badges.push({
        icon: <Tag className="h-3 w-3" />,
        label: "Estado",
        value: ({
          venta: "Venta",
          alquiler: "Alquiler",
          alquiler_temporal: "Alquiler Temporal",
          proyecto: "Proyecto",
          vendido: "Vendido",
          alquilado: "Alquilado",
        } as Record<string, string>)[filters.status] || filters.status,
      });
    }

    if (filters.city) {
      badges.push({
        icon: <MapPin className="h-3 w-3" />,
        label: "Ciudad",
        value: filters.city,
      });
    }

    if (filters.minPrice || filters.maxPrice) {
      const priceText =
        filters.minPrice && filters.maxPrice
          ? `$${filters.minPrice.toLocaleString()} - $${filters.maxPrice.toLocaleString()}`
          : filters.minPrice
          ? `Desde $${filters.minPrice.toLocaleString()}`
          : `Hasta $${filters.maxPrice.toLocaleString()}`;
      badges.push({
        icon: <DollarSign className="h-3 w-3" />,
        label: "Precio",
        value: priceText,
      });
    }

    if (filters.bedrooms) {
      badges.push({
        icon: <Bed className="h-3 w-3" />,
        label: "Dormitorios",
        value: `${filters.bedrooms}+`,
      });
    }

    if (filters.bathrooms) {
      badges.push({
        icon: <Bath className="h-3 w-3" />,
        label: "Baños",
        value: `${filters.bathrooms}+`,
      });
    }

    if (filters.minArea || filters.maxArea) {
      const areaText =
        filters.minArea && filters.maxArea
          ? `${filters.minArea} - ${filters.maxArea} m²`
          : filters.minArea
          ? `Desde ${filters.minArea} m²`
          : `Hasta ${filters.maxArea} m²`;
      badges.push({
        icon: <Maximize className="h-3 w-3" />,
        label: "Área",
        value: areaText,
      });
    }

    if (filters.features && filters.features.length > 0) {
      filters.features.forEach((feature: string) => {
        badges.push({
          icon: <Sparkles className="h-3 w-3" />,
          label: "Característica",
          value: feature,
        });
      });
    }

    return badges;
  };

  const exampleQueries = [
    "Casa con 3 dormitorios en Carrasco",
    "Apartamento en Punta del Este cerca de la playa",
    "Terreno grande para construir en Maldonado",
    "Oficina en el centro de Montevideo",
    "Casa con piscina por menos de 200 mil dólares",
  ];

  // Display text: show interim transcript while listening, otherwise show query
  const displayText = isListening && interimTranscript ? interimTranscript : query;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Search input */}
      <Card className={cn(
        "border-primary/20 shadow-lg transition-all",
        isListening && "border-red-400 shadow-red-100"
      )}>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Sparkles className={cn(
                "absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5",
                isListening ? "text-red-500" : "text-primary"
              )} />
              <Input
                type="text"
                placeholder={isListening ? "Escuchando..." : "Describe la propiedad que buscas en lenguaje natural..."}
                value={displayText}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className={cn(
                  "pl-10 pr-20 h-12 text-base transition-all",
                  isListening && "bg-red-50 border-red-200 placeholder:text-red-400"
                )}
                disabled={isSearching || isListening}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {query && !isListening && (
                  <button
                    onClick={clearSearch}
                    className="text-muted-foreground hover:text-foreground p-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                {isVoiceSupported && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={toggleVoiceRecognition}
                        className={cn(
                          "p-1.5 rounded-full transition-all",
                          isListening
                            ? "bg-red-500 text-white animate-pulse"
                            : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                        )}
                        disabled={isSearching}
                      >
                        {isListening ? (
                          <MicOff className="h-4 w-4" />
                        ) : (
                          <Mic className="h-4 w-4" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {isListening ? "Detener grabación" : "Buscar por voz"}
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            </div>
            <Button
              onClick={handleSearch}
              disabled={isSearching || query.length < 3 || isListening}
              className="h-12 px-6 gap-2"
            >
              {isSearching ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Buscar con IA
                </>
              )}
            </Button>
          </div>

          {/* Voice recording indicator */}
          {isListening && (
            <div className="mt-3 flex items-center gap-2 text-sm text-red-600">
              <div className="flex items-center gap-1">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                <span className="font-medium">Grabando...</span>
              </div>
              <span className="text-red-500">
                {interimTranscript || "Habla ahora para buscar propiedades"}
              </span>
            </div>
          )}

          {/* Example queries */}
          {!lastResult && !isListening && (
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <p className="text-sm text-muted-foreground">
                  Ejemplos de búsqueda:
                </p>
                {isVoiceSupported && (
                  <Badge variant="outline" className="text-xs gap-1">
                    <Mic className="h-3 w-3" />
                    Voz disponible
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {exampleQueries.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setQuery(example)}
                    className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI interpretation results */}
      {showFilters && lastResult && (
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-full bg-green-100">
                <Sparkles className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  <p className="text-sm font-medium text-green-800">
                    Interpretación de la IA
                  </p>
                  <p className="text-sm text-green-700 mt-1">
                    {lastResult.explanation}
                  </p>
                </div>

                {/* Filter badges */}
                {getFilterBadges().length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {getFilterBadges().map((badge, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="gap-1.5 bg-white border border-green-200"
                      >
                        {badge.icon}
                        <span className="text-muted-foreground">{badge.label}:</span>
                        <span className="font-medium">{badge.value}</span>
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Confidence indicator */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Confianza:
                  </span>
                  <div className="flex-1 max-w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        lastResult.confidence >= 0.8
                          ? "bg-green-500"
                          : lastResult.confidence >= 0.5
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      )}
                      style={{ width: `${lastResult.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium">
                    {Math.round(lastResult.confidence * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
