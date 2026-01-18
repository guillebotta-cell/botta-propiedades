import { useEffect, useMemo } from "react";
import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Header } from "@/components/Header";
import { ComparisonTable } from "@/components/ComparisonTable";
import { ComparisonMap } from "@/components/ComparisonMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Scale, ArrowLeft, Plus, Loader2, AlertCircle, FileDown } from "lucide-react";
import { useComparison } from "@/contexts/ComparisonContext";
import { exportComparisonToPDF } from "@/lib/exportPdf";
import { toast } from "sonner";
import { useState } from "react";

export default function Compare() {
  const [location] = useLocation();
  const { selectedIds, removeFromComparison, clearComparison } = useComparison();
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    if (!properties || properties.length < 2) {
      toast.error("Necesitas al menos 2 propiedades para exportar");
      return;
    }
    
    setIsExporting(true);
    try {
      const validProperties = properties.filter((p): p is NonNullable<typeof p> => p !== undefined);
      await exportComparisonToPDF(validProperties);
      toast.success("PDF exportado exitosamente");
    } catch (error) {
      console.error("Error exporting PDF:", error);
      toast.error("Error al exportar el PDF");
    } finally {
      setIsExporting(false);
    }
  };

  // Parse IDs from URL query params
  const urlIds = useMemo(() => {
    const searchParams = new URLSearchParams(location.split("?")[1] || "");
    const idsParam = searchParams.get("ids");
    if (idsParam) {
      return idsParam.split(",").map(Number).filter(n => !isNaN(n) && n > 0);
    }
    return [];
  }, [location]);

  // Use URL IDs if available, otherwise use context IDs
  const idsToCompare = urlIds.length > 0 ? urlIds : selectedIds;

  // Sync URL IDs to context on mount
  useEffect(() => {
    if (urlIds.length > 0) {
      // Context will be updated through the comparison bar
    }
  }, [urlIds]);

  const { data: properties, isLoading, error } = trpc.properties.getByIds.useQuery(
    { ids: idsToCompare },
    { enabled: idsToCompare.length > 0 }
  );

  const handleRemove = (id: number) => {
    removeFromComparison(id);
    // Update URL
    const newIds = idsToCompare.filter(i => i !== id);
    if (newIds.length > 0) {
      window.history.replaceState({}, "", `/compare?ids=${newIds.join(",")}`);
    } else {
      window.history.replaceState({}, "", "/compare");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Header />

      <main className="flex-1 container py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/favorites">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Scale className="h-6 w-6 text-primary" />
                Comparar Propiedades
              </h1>
              <p className="text-muted-foreground">
                {idsToCompare.length > 0
                  ? `Comparando ${idsToCompare.length} propiedad${idsToCompare.length > 1 ? "es" : ""}`
                  : "Selecciona propiedades para comparar"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {idsToCompare.length >= 2 && properties && properties.length >= 2 && (
              <Button
                variant="outline"
                onClick={handleExportPDF}
                disabled={isExporting}
                className="gap-2"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileDown className="h-4 w-4" />
                )}
                Exportar PDF
              </Button>
            )}
            {idsToCompare.length > 0 && (
              <Button
                variant="outline"
                onClick={() => {
                  clearComparison();
                  window.history.replaceState({}, "", "/compare");
                }}
              >
                Limpiar todo
              </Button>
            )}
            <Link href="/favorites">
              <Button variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                Agregar más
              </Button>
            </Link>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="h-12 w-12 text-destructive mb-4" />
              <h3 className="text-lg font-semibold mb-2">Error al cargar propiedades</h3>
              <p className="text-muted-foreground text-center mb-4">
                No pudimos cargar las propiedades para comparar.
              </p>
              <Button onClick={() => window.location.reload()}>
                Reintentar
              </Button>
            </CardContent>
          </Card>
        ) : idsToCompare.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Scale className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Sin propiedades para comparar</h3>
              <p className="text-muted-foreground text-center mb-6 max-w-md">
                Selecciona hasta 4 propiedades de tu lista de favoritos para compararlas lado a lado.
              </p>
              <Link href="/favorites">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Ir a Favoritos
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : idsToCompare.length === 1 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Scale className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Agrega más propiedades</h3>
              <p className="text-muted-foreground text-center mb-6 max-w-md">
                Necesitas al menos 2 propiedades para hacer una comparación. Agrega más desde tu lista de favoritos.
              </p>
              <Link href="/favorites">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Agregar propiedades
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardContent className="p-0">
                <ComparisonTable
                  properties={(properties || []).filter((p): p is NonNullable<typeof p> => p !== undefined)}
                  onRemove={handleRemove}
                />
              </CardContent>
            </Card>

            {/* Map */}
            <ComparisonMap
              properties={(properties || []).filter((p): p is NonNullable<typeof p> => p !== undefined)}
              onPropertyClick={(id) => {
                // Scroll to the property in the table or highlight it
                console.log("Property clicked:", id);
              }}
            />
          </div>
        )}

        {/* Tips */}
        {idsToCompare.length >= 2 && properties && properties.length >= 2 && (
          <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
            <h4 className="font-medium text-sm mb-2">💡 Consejos de comparación</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Los valores destacados en <span className="text-green-600 font-medium">verde</span> indican la mejor opción en esa categoría</li>
              <li>• El precio por m² te ayuda a comparar el valor real de cada propiedad</li>
              <li>• Puedes agregar hasta 4 propiedades para comparar simultáneamente</li>
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
