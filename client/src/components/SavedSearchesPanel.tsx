import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bookmark, BookmarkPlus, Trash2, Play, MoreVertical, Bell, BellOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

interface SavedSearchesPanelProps {
  currentFilters: {
    propertyType?: string;
    status?: string;
    city?: string;
    neighborhood?: string;
    minPrice?: number;
    maxPrice?: number;
    bedrooms?: number;
    bathrooms?: number;
    minArea?: number;
    maxArea?: number;
  };
  onApplySearch: (filters: any) => void;
}

export function SavedSearchesPanel({ currentFilters, onApplySearch }: SavedSearchesPanelProps) {
  const { user } = useAuth();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [notifyOnNewMatch, setNotifyOnNewMatch] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { data: savedSearches = [], refetch } = trpc.savedSearches.getAll.useQuery(undefined, {
    enabled: !!user,
  });

  const createMutation = trpc.savedSearches.create.useMutation({
    onSuccess: () => {
      toast.success("Búsqueda guardada", {
        description: "Tu búsqueda ha sido guardada exitosamente.",
      });
      refetch();
      setIsDialogOpen(false);
      setSearchName("");
      setNotifyOnNewMatch(false);
      setIsSaving(false);
    },
    onError: (error) => {
      toast.error("Error", {
        description: error.message || "No se pudo guardar la búsqueda.",
      });
      setIsSaving(false);
    },
  });

  const deleteMutation = trpc.savedSearches.delete.useMutation({
    onSuccess: () => {
      toast.success("Búsqueda eliminada", {
        description: "La búsqueda ha sido eliminada.",
      });
      refetch();
    },
    onError: (error) => {
      toast.error("Error", {
        description: error.message || "No se pudo eliminar la búsqueda.",
      });
    },
  });

  const useMutation = trpc.savedSearches.use.useMutation({
    onSuccess: (search) => {
      if (search?.filters) {
        onApplySearch(search.filters);
        toast.success("Búsqueda aplicada", {
          description: `Se aplicaron los filtros de "${search.name}".`,
        });
      }
    },
    onError: (error) => {
      toast.error("Error", {
        description: error.message || "No se pudo aplicar la búsqueda.",
      });
    },
  });

  const handleSave = () => {
    if (!searchName.trim()) {
      toast.error("Nombre requerido", {
        description: "Por favor ingresa un nombre para la búsqueda.",
      });
      return;
    }

    // Check if there are any active filters
    const hasFilters = Object.values(currentFilters).some(v => v !== undefined && v !== "");
    if (!hasFilters) {
      toast.error("Sin filtros", {
        description: "Aplica al menos un filtro antes de guardar la búsqueda.",
      });
      return;
    }

    setIsSaving(true);
    createMutation.mutate({
      name: searchName.trim(),
      filters: currentFilters,
      notifyOnNewMatch,
    });
  };

  const formatFilters = (filters: any) => {
    const parts: string[] = [];
    if (filters.city) parts.push(filters.city);
    if (filters.neighborhood) parts.push(filters.neighborhood);
    if (filters.propertyType) parts.push(filters.propertyType);
    if (filters.status) parts.push(filters.status);
    if (filters.bedrooms) parts.push(`${filters.bedrooms}+ dorm.`);
    if (filters.bathrooms) parts.push(`${filters.bathrooms}+ baños`);
    if (filters.minPrice || filters.maxPrice) {
      const min = filters.minPrice ? `$${filters.minPrice.toLocaleString()}` : "$0";
      const max = filters.maxPrice ? `$${filters.maxPrice.toLocaleString()}` : "∞";
      parts.push(`${min} - ${max}`);
    }
    if (filters.minArea || filters.maxArea) {
      const min = filters.minArea || 0;
      const max = filters.maxArea ? `${filters.maxArea}` : "∞";
      parts.push(`${min} - ${max} m²`);
    }
    return parts.length > 0 ? parts.join(" · ") : "Sin filtros";
  };

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* Save current search button */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full gap-2" size="sm">
            <BookmarkPlus className="h-4 w-4" />
            Guardar búsqueda actual
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Guardar búsqueda</DialogTitle>
            <DialogDescription>
              Guarda los filtros actuales para usarlos más tarde.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="search-name">Nombre de la búsqueda</Label>
              <Input
                id="search-name"
                placeholder="Ej: Apartamentos en Pocitos"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-sm font-medium mb-1">Filtros actuales:</p>
              <p className="text-sm text-muted-foreground">{formatFilters(currentFilters)}</p>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notify">Notificar nuevas propiedades</Label>
                <p className="text-xs text-muted-foreground">
                  Recibe alertas cuando haya propiedades que coincidan
                </p>
              </div>
              <Switch
                id="notify"
                checked={notifyOnNewMatch}
                onCheckedChange={setNotifyOnNewMatch}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Saved searches list */}
      {savedSearches.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Bookmark className="h-4 w-4" />
            Búsquedas guardadas ({savedSearches.length})
          </p>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {savedSearches.map((search) => (
              <div
                key={search.id}
                className="flex items-center justify-between p-2 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors group"
              >
                <button
                  className="flex-1 text-left"
                  onClick={() => useMutation.mutate({ id: search.id })}
                >
                  <p className="text-sm font-medium truncate">{search.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {formatFilters(search.filters)}
                  </p>
                </button>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {search.notifyOnNewMatch ? (
                    <Bell className="h-3 w-3 text-primary" />
                  ) : (
                    <BellOff className="h-3 w-3 text-muted-foreground" />
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => useMutation.mutate({ id: search.id })}>
                        <Play className="h-4 w-4 mr-2" />
                        Aplicar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => deleteMutation.mutate({ id: search.id })}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
