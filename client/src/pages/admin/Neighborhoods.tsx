import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, MapPin, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function Neighborhoods() {
  const { user, isAuthenticated } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingNeighborhood, setEditingNeighborhood] = useState<{ id: number; name: string; cityId: number } | null>(null);
  const [neighborhoodToDelete, setNeighborhoodToDelete] = useState<{ id: number; name: string } | null>(null);
  const [neighborhoodName, setNeighborhoodName] = useState("");
  const [selectedCityId, setSelectedCityId] = useState<string>("");

  const utils = trpc.useUtils();
  
  const { data: neighborhoods, isLoading } = trpc.neighborhoods.getAll.useQuery();
  const { data: cities } = trpc.cities.getAll.useQuery();
  
  const createNeighborhood = trpc.neighborhoods.create.useMutation({
    onSuccess: () => {
      toast.success("Barrio creado exitosamente");
      utils.neighborhoods.getAll.invalidate();
      setIsDialogOpen(false);
      setNeighborhoodName("");
      setSelectedCityId("");
    },
    onError: (error) => {
      toast.error(error.message || "Error al crear el barrio");
    },
  });

  const updateNeighborhood = trpc.neighborhoods.update.useMutation({
    onSuccess: () => {
      toast.success("Barrio actualizado exitosamente");
      utils.neighborhoods.getAll.invalidate();
      setIsDialogOpen(false);
      setEditingNeighborhood(null);
      setNeighborhoodName("");
      setSelectedCityId("");
    },
    onError: (error) => {
      toast.error(error.message || "Error al actualizar el barrio");
    },
  });

  const deleteNeighborhood = trpc.neighborhoods.delete.useMutation({
    onSuccess: () => {
      toast.success("Barrio eliminado exitosamente");
      utils.neighborhoods.getAll.invalidate();
      setIsDeleteDialogOpen(false);
      setNeighborhoodToDelete(null);
    },
    onError: (error) => {
      toast.error(error.message || "Error al eliminar el barrio");
    },
  });

  const isAdmin = user?.role === "admin";

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <main className="flex-1 container py-12">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No tienes permisos para acceder a esta página.
              </p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const handleOpenCreate = () => {
    setEditingNeighborhood(null);
    setNeighborhoodName("");
    setSelectedCityId("");
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (neighborhood: { id: number; name: string; cityId: number }) => {
    setEditingNeighborhood(neighborhood);
    setNeighborhoodName(neighborhood.name);
    setSelectedCityId(neighborhood.cityId.toString());
    setIsDialogOpen(true);
  };

  const handleOpenDelete = (neighborhood: { id: number; name: string }) => {
    setNeighborhoodToDelete(neighborhood);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!neighborhoodName.trim()) {
      toast.error("El nombre del barrio es requerido");
      return;
    }
    if (!selectedCityId) {
      toast.error("Debe seleccionar una ciudad");
      return;
    }

    if (editingNeighborhood) {
      updateNeighborhood.mutate({ 
        id: editingNeighborhood.id, 
        name: neighborhoodName.trim(),
        cityId: parseInt(selectedCityId)
      });
    } else {
      createNeighborhood.mutate({ 
        name: neighborhoodName.trim(),
        cityId: parseInt(selectedCityId)
      });
    }
  };

  const handleDelete = () => {
    if (neighborhoodToDelete) {
      deleteNeighborhood.mutate({ id: neighborhoodToDelete.id });
    }
  };

  const getCityName = (cityId: number) => {
    const city = cities?.find(c => c.id === cityId);
    return city?.name || "Ciudad desconocida";
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      <main className="flex-1 container py-8">
        <div className="mb-6">
          <Link href="/admin" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Volver al Panel de Administración
          </Link>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-[#2E3376]">Gestión de Barrios</h1>
              <p className="text-muted-foreground mt-1">
                Administra los barrios disponibles para las propiedades
              </p>
            </div>
            <Button onClick={handleOpenCreate} className="bg-[#2E3376] hover:bg-[#1e2255]">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Barrio
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Barrios Registrados
            </CardTitle>
            <CardDescription>
              Lista de todos los barrios donde se pueden registrar propiedades
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : neighborhoods && neighborhoods.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Ciudad</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {neighborhoods.map((neighborhood) => (
                    <TableRow key={neighborhood.id}>
                      <TableCell className="font-mono text-sm">{neighborhood.id}</TableCell>
                      <TableCell className="font-medium">{neighborhood.name}</TableCell>
                      <TableCell>{getCityName(neighborhood.cityId)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenEdit(neighborhood)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleOpenDelete(neighborhood)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12">
                <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No hay barrios registrados</p>
                <Button onClick={handleOpenCreate} variant="outline" className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar primer barrio
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer />

      {/* Dialog para crear/editar barrio */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingNeighborhood ? "Editar Barrio" : "Nuevo Barrio"}
            </DialogTitle>
            <DialogDescription>
              {editingNeighborhood
                ? "Modifica los datos del barrio"
                : "Ingresa los datos del nuevo barrio"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="cityId">Ciudad</Label>
                <Select value={selectedCityId || "placeholder"} onValueChange={(v) => setSelectedCityId(v === "placeholder" ? "" : v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar ciudad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="placeholder" disabled>Seleccionar ciudad</SelectItem>
                    {cities?.map((city) => (
                      <SelectItem key={city.id} value={city.id.toString()}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="neighborhoodName">Nombre del barrio</Label>
                <Input
                  id="neighborhoodName"
                  value={neighborhoodName}
                  onChange={(e) => setNeighborhoodName(e.target.value)}
                  placeholder="Ej: Pocitos"
                  autoFocus
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-[#2E3376] hover:bg-[#1e2255]"
                disabled={createNeighborhood.isPending || updateNeighborhood.isPending}
              >
                {(createNeighborhood.isPending || updateNeighborhood.isPending) && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                {editingNeighborhood ? "Guardar Cambios" : "Crear Barrio"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmación para eliminar */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar barrio?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas eliminar el barrio "{neighborhoodToDelete?.name}"?
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteNeighborhood.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
