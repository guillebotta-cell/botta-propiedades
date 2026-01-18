import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Folder,
  FolderPlus,
  Home,
  Palmtree,
  TrendingUp,
  Truck,
  Heart,
  Star,
  Building,
  MapPin,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface FolderSelectorProps {
  propertyId: number;
  trigger?: React.ReactNode;
  onCreateFolder?: () => void;
}

const iconMap: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  folder: Folder,
  home: Home,
  vacation: Palmtree,
  investment: TrendingUp,
  moving: Truck,
  heart: Heart,
  star: Star,
  building: Building,
  location: MapPin,
};

export function FolderSelector({
  propertyId,
  trigger,
  onCreateFolder,
}: FolderSelectorProps) {
  const [open, setOpen] = useState(false);
  const [loadingFolders, setLoadingFolders] = useState<Set<number>>(new Set());

  const utils = trpc.useUtils();

  // Get favorite ID for this property
  const { data: favoriteId } = trpc.favorites.getFavoriteId.useQuery(
    { propertyId },
    { enabled: open }
  );

  // Get all user folders
  const { data: folders, isLoading: foldersLoading } = trpc.folders.getAll.useQuery(
    undefined,
    { enabled: open }
  );

  // Get folders that contain this favorite
  const { data: currentFolders, isLoading: currentFoldersLoading } =
    trpc.favorites.getFoldersForFavorite.useQuery(
      { favoriteId: favoriteId || 0 },
      { enabled: open && !!favoriteId }
    );

  const addToFolder = trpc.folders.addFavorite.useMutation({
    onSuccess: () => {
      utils.favorites.getFoldersForFavorite.invalidate({ favoriteId: favoriteId || 0 });
      utils.favorites.getByFolders.invalidate();
      toast.success("Propiedad añadida a la carpeta");
    },
    onError: (error) => {
      toast.error(error.message || "Error al añadir a la carpeta");
    },
  });

  const removeFromFolder = trpc.folders.removeFavorite.useMutation({
    onSuccess: () => {
      utils.favorites.getFoldersForFavorite.invalidate({ favoriteId: favoriteId || 0 });
      utils.favorites.getByFolders.invalidate();
      toast.success("Propiedad eliminada de la carpeta");
    },
    onError: (error) => {
      toast.error(error.message || "Error al eliminar de la carpeta");
    },
  });

  const handleToggleFolder = async (folderId: number, isInFolder: boolean) => {
    if (!favoriteId) {
      toast.error("Primero debes agregar esta propiedad a favoritos");
      return;
    }

    setLoadingFolders((prev) => new Set(prev).add(folderId));

    try {
      if (isInFolder) {
        await removeFromFolder.mutateAsync({ folderId, favoriteId });
      } else {
        await addToFolder.mutateAsync({ folderId, favoriteId });
      }
    } finally {
      setLoadingFolders((prev) => {
        const next = new Set(prev);
        next.delete(folderId);
        return next;
      });
    }
  };

  const currentFolderIds = new Set(currentFolders?.map((f) => f.id) || []);
  const isLoading = foldersLoading || currentFoldersLoading;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2">
            <Folder className="h-4 w-4" />
            Organizar
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="end">
        <div className="p-3 border-b">
          <h4 className="font-medium text-sm">Añadir a carpeta</h4>
          <p className="text-xs text-muted-foreground mt-1">
            Organiza esta propiedad en carpetas
          </p>
        </div>

        {!favoriteId ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            Primero agrega esta propiedad a favoritos
          </div>
        ) : isLoading ? (
          <div className="p-4 flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : folders && folders.length > 0 ? (
          <ScrollArea className="max-h-64">
            <div className="p-2">
              {folders.map((folder) => {
                const IconComponent = iconMap[folder.icon || "folder"] || Folder;
                const isInFolder = currentFolderIds.has(folder.id);
                const isLoadingFolder = loadingFolders.has(folder.id);

                return (
                  <div
                    key={folder.id}
                    className={cn(
                      "flex items-center gap-3 p-2 rounded-md hover:bg-muted cursor-pointer",
                      isLoadingFolder && "opacity-50 pointer-events-none"
                    )}
                    onClick={() => handleToggleFolder(folder.id, isInFolder)}
                  >
                    {isLoadingFolder ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Checkbox checked={isInFolder} />
                    )}
                    <div
                      className="p-1.5 rounded"
                      style={{ backgroundColor: `${folder.color || "#3b82f6"}20` }}
                    >
                      <IconComponent
                        className="h-4 w-4"
                        style={{ color: folder.color || "#3b82f6" }}
                      />
                    </div>
                    <span className="text-sm flex-1 truncate">{folder.name}</span>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        ) : (
          <div className="p-4 text-center text-sm text-muted-foreground">
            No tienes carpetas creadas
          </div>
        )}

        {onCreateFolder && (
          <div className="p-2 border-t">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={() => {
                setOpen(false);
                onCreateFolder();
              }}
            >
              <FolderPlus className="h-4 w-4" />
              Crear nueva carpeta
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
