import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocalFavorites } from "@/hooks/useLocalFavorites";
import { getLoginUrl } from "@/const";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PropertyCard } from "@/components/PropertyCard";
import { FolderCard } from "@/components/FolderCard";
import { FolderDialog } from "@/components/FolderDialog";
import { FolderSelector } from "@/components/FolderSelector";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Heart,
  Loader2,
  Search,
  FolderPlus,
  Grid3X3,
  FolderOpen,
  ArrowLeft,
  Folder,
  Scale,
  LogIn,
  Cloud,
} from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { CompareButton } from "@/components/CompareButton";
import { ShareFavoritesButton } from "@/components/ShareButton";

export default function Favorites() {
  const { isAuthenticated } = useAuth();
  const { localFavorites, getLocalFavoriteIds, isLoaded: localLoaded, clearLocalFavorites } = useLocalFavorites();
  
  const [activeTab, setActiveTab] = useState("all");
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<any>(null);
  const [deletingFolder, setDeletingFolder] = useState<any>(null);
  const [selectedFolder, setSelectedFolder] = useState<any>(null);
  const [syncingFavorites, setSyncingFavorites] = useState(false);

  const utils = trpc.useUtils();

  // Get all favorites for authenticated users
  const { data: allProperties = [], isLoading: allLoading } =
    trpc.favorites.getProperties.useQuery(undefined, {
      enabled: isAuthenticated,
    });

  // Get local favorites properties for non-authenticated users
  const localFavoriteIds = getLocalFavoriteIds();
  const { data: localFavoriteProperties = [], isLoading: localPropsLoading } =
    trpc.properties.getByIds.useQuery(
      { ids: localFavoriteIds },
      { enabled: !isAuthenticated && localLoaded && localFavoriteIds.length > 0 }
    );

  // Get favorites organized by folders (only for authenticated users)
  const { data: organizedData, isLoading: organizedLoading } =
    trpc.favorites.getByFolders.useQuery(undefined, {
      enabled: isAuthenticated,
    });

  // Get folder favorites when a folder is selected
  const { data: folderProperties = [], isLoading: folderLoading } =
    trpc.folders.getFavorites.useQuery(
      { folderId: selectedFolder?.id || 0 },
      { enabled: !!selectedFolder && isAuthenticated }
    );

  // Mutation to sync local favorites to server
  const syncFavoritesMutation = trpc.favorites.syncFromLocal.useMutation({
    onSuccess: (result: { synced: number; total: number }) => {
      clearLocalFavorites();
      utils.favorites.getProperties.invalidate();
      utils.favorites.getByFolders.invalidate();
      toast.success(`${result.synced} favoritos sincronizados correctamente`);
      setSyncingFavorites(false);
    },
    onError: () => {
      toast.error("Error al sincronizar favoritos");
      setSyncingFavorites(false);
    },
  });

  // Mutations for folders
  const createFolder = trpc.folders.create.useMutation({
    onSuccess: () => {
      utils.folders.getAll.invalidate();
      utils.favorites.getByFolders.invalidate();
      setFolderDialogOpen(false);
      toast.success("Carpeta creada exitosamente");
    },
    onError: (error) => {
      toast.error(error.message || "Error al crear la carpeta");
    },
  });

  const updateFolder = trpc.folders.update.useMutation({
    onSuccess: () => {
      utils.folders.getAll.invalidate();
      utils.favorites.getByFolders.invalidate();
      setFolderDialogOpen(false);
      setEditingFolder(null);
      toast.success("Carpeta actualizada exitosamente");
    },
    onError: (error) => {
      toast.error(error.message || "Error al actualizar la carpeta");
    },
  });

  const deleteFolder = trpc.folders.delete.useMutation({
    onSuccess: () => {
      utils.folders.getAll.invalidate();
      utils.favorites.getByFolders.invalidate();
      setDeletingFolder(null);
      if (selectedFolder?.id === deletingFolder?.id) {
        setSelectedFolder(null);
      }
      toast.success("Carpeta eliminada exitosamente");
    },
    onError: (error) => {
      toast.error(error.message || "Error al eliminar la carpeta");
    },
  });

  // Auto-sync local favorites when user logs in
  useEffect(() => {
    if (isAuthenticated && localLoaded && localFavoriteIds.length > 0 && !syncingFavorites) {
      setSyncingFavorites(true);
      syncFavoritesMutation.mutate({ propertyIds: localFavoriteIds });
    }
  }, [isAuthenticated, localLoaded, localFavoriteIds.length]);

  const handleSaveFolder = (data: {
    name: string;
    description?: string;
    color: string;
    icon: string;
  }) => {
    if (editingFolder) {
      updateFolder.mutate({ id: editingFolder.id, ...data });
    } else {
      createFolder.mutate(data);
    }
  };

  const handleEditFolder = (folder: any) => {
    setEditingFolder(folder);
    setFolderDialogOpen(true);
  };

  const handleDeleteFolder = (folder: any) => {
    setDeletingFolder(folder);
  };

  const handleOpenFolder = (folder: any) => {
    setSelectedFolder(folder);
  };

  const handleBackToFolders = () => {
    setSelectedFolder(null);
  };

  // Determine which properties to show
  const displayProperties = isAuthenticated ? allProperties : localFavoriteProperties;
  const isLoading = isAuthenticated ? allLoading || organizedLoading : localPropsLoading;

  // Render folder view (only for authenticated users)
  if (selectedFolder && isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-8">
          <div className="container">
            {/* Back button and folder header */}
            <div className="mb-8">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackToFolders}
                className="mb-4 -ml-2 gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Volver a carpetas
              </Button>

              <div className="flex items-center gap-4">
                <div
                  className="p-3 rounded-xl"
                  style={{ backgroundColor: `${selectedFolder.color || "#3b82f6"}20` }}
                >
                  <Folder
                    className="h-8 w-8"
                    style={{ color: selectedFolder.color || "#3b82f6" }}
                  />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">{selectedFolder.name}</h1>
                  {selectedFolder.description && (
                    <p className="text-muted-foreground mt-1">
                      {selectedFolder.description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Folder properties */}
            {folderLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : folderProperties.length > 0 ? (
              <>
                <p className="text-muted-foreground mb-6">
                  {folderProperties.length} propiedad
                  {folderProperties.length !== 1 ? "es" : ""} en esta carpeta
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {folderProperties.map((property: any) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      showFavorite={true}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">Carpeta vacía</h3>
                <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                  Añade propiedades a esta carpeta desde la vista de favoritos
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={handleBackToFolders}
                >
                  Volver a favoritos
                </Button>
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-8">
        <div className="container">
          {/* Page header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Heart className="h-8 w-8 text-red-500 fill-red-500" />
                Mis Favoritos
              </h1>
              <p className="text-muted-foreground mt-2">
                {isAuthenticated 
                  ? "Propiedades que has guardado para ver más tarde"
                  : "Propiedades guardadas en este dispositivo"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Share favorites button - works for both authenticated and non-authenticated users */}
              {displayProperties && displayProperties.length > 0 && (
                <ShareFavoritesButton
                  favorites={displayProperties.filter((p): p is NonNullable<typeof p> => p != null).map(p => ({
                    id: p.id,
                    title: p.title,
                    url: `/properties/${p.id}`,
                  }))}
                  variant="outline"
                />
              )}
              {isAuthenticated && (
                <>
                  <Link href="/compare">
                    <Button variant="outline" className="gap-2">
                      <Scale className="h-4 w-4" />
                      Comparar
                    </Button>
                  </Link>
                  <Button
                    onClick={() => {
                      setEditingFolder(null);
                      setFolderDialogOpen(true);
                    }}
                    className="gap-2"
                  >
                    <FolderPlus className="h-4 w-4" />
                    Nueva carpeta
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Login prompt for non-authenticated users with local favorites */}
          {!isAuthenticated && localFavoriteIds.length > 0 && (
            <Card className="mb-6 border-primary/20 bg-primary/5">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-primary/10">
                      <Cloud className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Sincroniza tus favoritos</p>
                      <p className="text-sm text-muted-foreground">
                        Inicia sesión para guardar tus favoritos en la nube y acceder desde cualquier dispositivo
                      </p>
                    </div>
                  </div>
                  <a href={getLoginUrl()}>
                    <Button className="gap-2">
                      <LogIn className="h-4 w-4" />
                      Iniciar sesión
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tabs - only show folders tab for authenticated users */}
          {isAuthenticated ? (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
              <TabsList>
                <TabsTrigger value="all" className="gap-2">
                  <Grid3X3 className="h-4 w-4" />
                  Todas ({displayProperties.length})
                </TabsTrigger>
                <TabsTrigger value="folders" className="gap-2">
                  <FolderOpen className="h-4 w-4" />
                  Por carpetas
                </TabsTrigger>
              </TabsList>

              {/* All favorites tab */}
              <TabsContent value="all" className="mt-6">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : displayProperties.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayProperties.map((property: any) => (
                      <div key={property.id} className="relative group">
                        <PropertyCard property={property} showFavorite={true} />
                        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                          <CompareButton propertyId={property.id} />
                          <FolderSelector
                            propertyId={property.id}
                            onCreateFolder={() => {
                              setEditingFolder(null);
                              setFolderDialogOpen(true);
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold">
                      No tienes propiedades favoritas
                    </h3>
                    <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                      Explora nuestras propiedades y guarda las que más te interesen
                      haciendo clic en el corazón
                    </p>
                    <Link href="/properties">
                      <Button className="mt-4 gap-2">
                        <Search className="h-4 w-4" />
                        Explorar propiedades
                      </Button>
                    </Link>
                  </div>
                )}
              </TabsContent>

              {/* Folders tab */}
              <TabsContent value="folders" className="mt-6">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Folders grid */}
                    {organizedData?.folders && organizedData.folders.length > 0 && (
                      <div>
                        <h2 className="text-lg font-semibold mb-4">Mis carpetas</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {organizedData.folders.map((folder: any) => (
                            <FolderCard
                              key={folder.id}
                              folder={folder}
                              count={folder.count}
                              onOpen={() => handleOpenFolder(folder)}
                              onEdit={() => handleEditFolder(folder)}
                              onDelete={() => handleDeleteFolder(folder)}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Unorganized favorites */}
                    {organizedData?.unorganized && organizedData.unorganized.length > 0 && (
                      <div>
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                          <Heart className="h-5 w-5 text-muted-foreground" />
                          Sin organizar ({organizedData.unorganized.length})
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {organizedData.unorganized.map((property: any) => (
                            <div key={property.id} className="relative group">
                              <PropertyCard property={property} showFavorite={true} />
                              <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <FolderSelector
                                  propertyId={property.id}
                                  onCreateFolder={() => {
                                    setEditingFolder(null);
                                    setFolderDialogOpen(true);
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Empty state */}
                    {(!organizedData?.folders || organizedData.folders.length === 0) &&
                      (!organizedData?.unorganized || organizedData.unorganized.length === 0) && (
                        <div className="text-center py-12">
                          <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                          <h3 className="text-lg font-semibold">
                            Organiza tus favoritos
                          </h3>
                          <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                            Crea carpetas para organizar tus propiedades favoritas por
                            categorías como "Vacaciones", "Inversión" o "Mudanza"
                          </p>
                          <Button
                            className="mt-4 gap-2"
                            onClick={() => {
                              setEditingFolder(null);
                              setFolderDialogOpen(true);
                            }}
                          >
                            <FolderPlus className="h-4 w-4" />
                            Crear primera carpeta
                          </Button>
                        </div>
                      )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          ) : (
            // Non-authenticated user view - simple list
            <div className="mt-6">
              {isLoading || !localLoaded ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : displayProperties.length > 0 ? (
                <>
                  <p className="text-muted-foreground mb-4">
                    {displayProperties.length} propiedad{displayProperties.length !== 1 ? "es" : ""} guardada{displayProperties.length !== 1 ? "s" : ""}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayProperties.map((property: any) => (
                      <div key={property.id} className="relative group">
                        <PropertyCard property={property} showFavorite={true} />
                        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <CompareButton propertyId={property.id} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold">
                    No tienes propiedades favoritas
                  </h3>
                  <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                    Explora nuestras propiedades y guarda las que más te interesen
                    haciendo clic en el corazón
                  </p>
                  <Link href="/properties">
                    <Button className="mt-4 gap-2">
                      <Search className="h-4 w-4" />
                      Explorar propiedades
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Folder dialog - only for authenticated users */}
      {isAuthenticated && (
        <>
          <FolderDialog
            open={folderDialogOpen}
            onOpenChange={(open) => {
              setFolderDialogOpen(open);
              if (!open) setEditingFolder(null);
            }}
            onSave={handleSaveFolder}
            isLoading={createFolder.isPending || updateFolder.isPending}
            folder={editingFolder}
          />

          {/* Delete confirmation dialog */}
          <AlertDialog
            open={!!deletingFolder}
            onOpenChange={(open) => !open && setDeletingFolder(null)}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar carpeta?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción eliminará la carpeta "{deletingFolder?.name}" y quitará
                  todas las propiedades de ella. Las propiedades seguirán en tus
                  favoritos.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteFolder.mutate({ id: deletingFolder?.id })}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleteFolder.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </div>
  );
}
