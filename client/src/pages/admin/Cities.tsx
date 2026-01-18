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
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Building, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function Cities() {
  const { user, isAuthenticated } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingCity, setEditingCity] = useState<{ id: number; name: string } | null>(null);
  const [cityToDelete, setCityToDelete] = useState<{ id: number; name: string } | null>(null);
  const [cityName, setCityName] = useState("");

  const utils = trpc.useUtils();
  
  const { data: cities, isLoading } = trpc.cities.getAll.useQuery();
  
  const createCity = trpc.cities.create.useMutation({
    onSuccess: () => {
      toast.success("Ciudad creada exitosamente");
      utils.cities.getAll.invalidate();
      setIsDialogOpen(false);
      setCityName("");
    },
    onError: (error) => {
      toast.error(error.message || "Error al crear la ciudad");
    },
  });

  const updateCity = trpc.cities.update.useMutation({
    onSuccess: () => {
      toast.success("Ciudad actualizada exitosamente");
      utils.cities.getAll.invalidate();
      setIsDialogOpen(false);
      setEditingCity(null);
      setCityName("");
    },
    onError: (error) => {
      toast.error(error.message || "Error al actualizar la ciudad");
    },
  });

  const deleteCity = trpc.cities.delete.useMutation({
    onSuccess: () => {
      toast.success("Ciudad eliminada exitosamente");
      utils.cities.getAll.invalidate();
      setIsDeleteDialogOpen(false);
      setCityToDelete(null);
    },
    onError: (error) => {
      toast.error(error.message || "Error al eliminar la ciudad");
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
    setEditingCity(null);
    setCityName("");
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (city: { id: number; name: string }) => {
    setEditingCity(city);
    setCityName(city.name);
    setIsDialogOpen(true);
  };

  const handleOpenDelete = (city: { id: number; name: string }) => {
    setCityToDelete(city);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityName.trim()) {
      toast.error("El nombre de la ciudad es requerido");
      return;
    }

    if (editingCity) {
      updateCity.mutate({ id: editingCity.id, name: cityName.trim() });
    } else {
      createCity.mutate({ name: cityName.trim() });
    }
  };

  const handleDelete = () => {
    if (cityToDelete) {
      deleteCity.mutate({ id: cityToDelete.id });
    }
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
              <h1 className="text-3xl font-bold text-[#2E3376]">Gestión de Ciudades</h1>
              <p className="text-muted-foreground mt-1">
                Administra las ciudades disponibles para las propiedades
              </p>
            </div>
            <Button onClick={handleOpenCreate} className="bg-[#2E3376] hover:bg-[#1e2255]">
              <Plus className="h-4 w-4 mr-2" />
              Nueva Ciudad
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Ciudades Registradas
            </CardTitle>
            <CardDescription>
              Lista de todas las ciudades donde se pueden registrar propiedades
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : cities && cities.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cities.map((city) => (
                    <TableRow key={city.id}>
                      <TableCell className="font-mono text-sm">{city.id}</TableCell>
                      <TableCell className="font-medium">{city.name}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenEdit(city)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleOpenDelete(city)}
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
                <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No hay ciudades registradas</p>
                <Button onClick={handleOpenCreate} variant="outline" className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar primera ciudad
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer />

      {/* Dialog para crear/editar ciudad */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCity ? "Editar Ciudad" : "Nueva Ciudad"}
            </DialogTitle>
            <DialogDescription>
              {editingCity
                ? "Modifica el nombre de la ciudad"
                : "Ingresa el nombre de la nueva ciudad"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="cityName">Nombre de la ciudad</Label>
                <Input
                  id="cityName"
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  placeholder="Ej: Montevideo"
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
                disabled={createCity.isPending || updateCity.isPending}
              >
                {(createCity.isPending || updateCity.isPending) && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                {editingCity ? "Guardar Cambios" : "Crear Ciudad"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmación para eliminar */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar ciudad?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas eliminar la ciudad "{cityToDelete?.name}"?
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteCity.isPending && (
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
