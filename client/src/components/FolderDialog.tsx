import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Folder,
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

interface FolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: {
    name: string;
    description?: string;
    color: string;
    icon: string;
  }) => void;
  isLoading?: boolean;
  folder?: {
    id: number;
    name: string;
    description?: string | null;
    color?: string | null;
    icon?: string | null;
  } | null;
}

const icons = [
  { id: "folder", icon: Folder, label: "Carpeta" },
  { id: "home", icon: Home, label: "Casa" },
  { id: "vacation", icon: Palmtree, label: "Vacaciones" },
  { id: "investment", icon: TrendingUp, label: "Inversión" },
  { id: "moving", icon: Truck, label: "Mudanza" },
  { id: "heart", icon: Heart, label: "Favoritos" },
  { id: "star", icon: Star, label: "Destacados" },
  { id: "building", icon: Building, label: "Edificio" },
  { id: "location", icon: MapPin, label: "Ubicación" },
];

const colors = [
  { id: "#3b82f6", name: "Azul" },
  { id: "#10b981", name: "Verde" },
  { id: "#f59e0b", name: "Naranja" },
  { id: "#ef4444", name: "Rojo" },
  { id: "#8b5cf6", name: "Púrpura" },
  { id: "#ec4899", name: "Rosa" },
  { id: "#06b6d4", name: "Cian" },
  { id: "#6b7280", name: "Gris" },
];

export function FolderDialog({
  open,
  onOpenChange,
  onSave,
  isLoading,
  folder,
}: FolderDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState("#3b82f6");
  const [selectedIcon, setSelectedIcon] = useState("folder");

  useEffect(() => {
    if (folder) {
      setName(folder.name);
      setDescription(folder.description || "");
      setSelectedColor(folder.color || "#3b82f6");
      setSelectedIcon(folder.icon || "folder");
    } else {
      setName("");
      setDescription("");
      setSelectedColor("#3b82f6");
      setSelectedIcon("folder");
    }
  }, [folder, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      description: description.trim() || undefined,
      color: selectedColor,
      icon: selectedIcon,
    });
  };

  const isEditing = !!folder;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Editar carpeta" : "Nueva carpeta"}
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Modifica los detalles de tu carpeta de favoritos."
                : "Crea una nueva carpeta para organizar tus propiedades favoritas."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                placeholder="Ej: Vacaciones, Inversión, Mudanza..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Descripción (opcional)</Label>
              <Textarea
                id="description"
                placeholder="Describe el propósito de esta carpeta..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>

            <div className="grid gap-2">
              <Label>Ícono</Label>
              <div className="flex flex-wrap gap-2">
                {icons.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedIcon(item.id)}
                      className={cn(
                        "p-2 rounded-lg border-2 transition-all",
                        selectedIcon === item.id
                          ? "border-primary bg-primary/10"
                          : "border-transparent hover:bg-muted"
                      )}
                      title={item.label}
                    >
                      <IconComponent
                        className="h-5 w-5"
                        style={{
                          color: selectedIcon === item.id ? selectedColor : undefined,
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setSelectedColor(color.id)}
                    className={cn(
                      "w-8 h-8 rounded-full border-2 transition-all",
                      selectedColor === color.id
                        ? "border-foreground scale-110"
                        : "border-transparent hover:scale-105"
                    )}
                    style={{ backgroundColor: color.id }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="grid gap-2">
              <Label>Vista previa</Label>
              <div
                className="flex items-center gap-3 p-3 rounded-lg border-l-4"
                style={{ borderLeftColor: selectedColor }}
              >
                <div
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: `${selectedColor}20` }}
                >
                  {(() => {
                    const IconComponent =
                      icons.find((i) => i.id === selectedIcon)?.icon || Folder;
                    return (
                      <IconComponent
                        className="h-5 w-5"
                        style={{ color: selectedColor }}
                      />
                    );
                  })()}
                </div>
                <div>
                  <p className="font-medium">{name || "Nombre de carpeta"}</p>
                  <p className="text-sm text-muted-foreground">0 propiedades</p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={!name.trim() || isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Guardar cambios" : "Crear carpeta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
