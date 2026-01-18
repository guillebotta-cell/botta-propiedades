import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Folder,
  MoreVertical,
  Edit,
  Trash2,
  ChevronRight,
  Home,
  Palmtree,
  TrendingUp,
  Truck,
  Heart,
  Star,
  Building,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FolderCardProps {
  folder: {
    id: number;
    name: string;
    description?: string | null;
    color?: string | null;
    icon?: string | null;
  };
  count: number;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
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

export function FolderCard({ folder, count, onOpen, onEdit, onDelete }: FolderCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  const IconComponent = iconMap[folder.icon || "folder"] || Folder;
  const folderColor = folder.color || "#3b82f6";

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all duration-200 hover:shadow-md group",
        "border-l-4"
      )}
      style={{ borderLeftColor: folderColor }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onOpen}
    >
      <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-3">
          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: `${folderColor}20` }}
          >
            <IconComponent className="h-5 w-5" style={{ color: folderColor }} />
          </div>
          <div>
            <h3 className="font-semibold text-base">{folder.name}</h3>
            <p className="text-sm text-muted-foreground">
              {count} {count === 1 ? "propiedad" : "propiedades"}
            </p>
          </div>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity",
                isHovered && "opacity-100"
              )}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
            >
              <Edit className="h-4 w-4 mr-2" />
              Editar carpeta
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Eliminar carpeta
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      
      {folder.description && (
        <CardContent className="pt-0 pb-3">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {folder.description}
          </p>
        </CardContent>
      )}
      
      <div className="px-4 pb-3 flex items-center justify-end text-sm text-muted-foreground">
        <span className="flex items-center gap-1 group-hover:text-primary transition-colors">
          Ver propiedades
          <ChevronRight className="h-4 w-4" />
        </span>
      </div>
    </Card>
  );
}
