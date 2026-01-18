import { useState, useEffect, useRef } from "react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, X, Plus, Upload, ImagePlus, GripVertical, MapPin, Navigation } from "lucide-react";
import { LocationPicker } from "./LocationPicker";
import type { Property } from "../../../drizzle/schema";

interface PropertyFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId?: number;
  onSuccess?: () => void;
}

const PROPERTY_TYPES = [
  { value: "casa", label: "Casa" },
  { value: "apartamento", label: "Apartamento" },
  { value: "terreno", label: "Terreno" },
  { value: "chacra", label: "Chacra" },
  { value: "comercial", label: "Comercial" },
  { value: "oficina", label: "Oficina" },
  { value: "ph", label: "PH (Propiedad Horizontal)" },
  { value: "garage", label: "Garage" },
  { value: "deposito", label: "Depósito" },
];

const STATUS_OPTIONS = [
  { value: "venta", label: "Venta" },
  { value: "alquiler", label: "Alquiler" },
  { value: "alquiler_temporal", label: "Alquiler Temporal" },
  { value: "proyecto", label: "Proyecto" },
  { value: "vendido", label: "Vendido" },
  { value: "alquilado", label: "Alquilado" },
];

const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD" },
  { value: "UYU", label: "UYU" },
];

const SOIL_TYPES = [
  { value: "agricola", label: "Agrícola" },
  { value: "ganadero", label: "Ganadero" },
  { value: "mixto", label: "Mixto" },
  { value: "forestal", label: "Forestal" },
  { value: "humedal", label: "Humedal" },
  { value: "rocoso", label: "Rocoso" },
  { value: "arenoso", label: "Arenoso" },
  { value: "otro", label: "Otro" },
];

const ROAD_ACCESS_OPTIONS = [
  { value: "asfalto", label: "Asfalto" },
  { value: "balasto", label: "Balasto" },
  { value: "tierra", label: "Tierra" },
  { value: "sin_acceso", label: "Sin acceso vehicular" },
];

const GARAGE_TYPES = [
  { value: "cubierto", label: "Cubierto" },
  { value: "descubierto", label: "Descubierto" },
  { value: "subterraneo", label: "Subterráneo" },
  { value: "mixto", label: "Mixto" },
];

const FLOOR_TYPES = [
  { value: "hormigon", label: "Hormigón" },
  { value: "asfalto", label: "Asfalto" },
  { value: "tierra", label: "Tierra" },
  { value: "ceramico", label: "Cerámico" },
  { value: "otro", label: "Otro" },
];

export function PropertyFormDialog({
  open,
  onOpenChange,
  propertyId,
  onSuccess,
}: PropertyFormDialogProps) {
  const isEditing = !!propertyId;
  const utils = trpc.useUtils();

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    currency: "USD",
    propertyType: "casa",
    status: "venta",
    address: "",
    city: "",
    neighborhood: "",
    bedrooms: "",
    bathrooms: "",
    area: "",
    parking: "",
    yearBuilt: "",
    whatsappNumber: "",
    featured: false,
    images: [] as string[],
    videoUrl: "",
    latitude: "",
    longitude: "",
    // Campos rurales
    hectares: "",
    soilType: "",
    hasWater: false,
    hasElectricity: false,
    hasGas: false,
    hasInternet: false,
    hasSewage: false,
    distanceToCity: "",
    roadAccess: "",
    // Campos para Edificios
    totalUnits: "",
    totalFloors: "",
    occupancyRate: "",
    monthlyIncome: "",
    // Campos para Garajes
    vehicleCapacity: "",
    garageType: "",
    hasSecurityGate: false,
    has24hSecurity: false,
    // Campos para Depósitos
    ceilingHeight: "",
    hasTruckAccess: false,
    hasLoadingDock: false,
    floorType: "",
    // Campos para PH
    unitsInComplex: "",
    monthlyExpenses: "",
    hasCommonAreas: false,
    hasPool: false,
    hasBBQ: false,
  });

  const [newImageUrl, setNewImageUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [draggedImageIndex, setDraggedImageIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch cities and neighborhoods
  const { data: citiesList = [] } = trpc.cities.getAll.useQuery();
  
  // Find selected city ID based on city name
  const selectedCityId = citiesList.find((c) => c.name === formData.city)?.id;
  
  // Fetch neighborhoods for selected city
  const { data: neighborhoodsList = [] } = trpc.neighborhoods.getByCity.useQuery(
    { cityId: selectedCityId! },
    { enabled: !!selectedCityId }
  );

  // Fetch property data if editing
  const { data: property, isLoading: propertyLoading } = trpc.properties.getById.useQuery(
    { id: propertyId! },
    { enabled: isEditing && open }
  );

  // Update form when property data is loaded
  useEffect(() => {
    if (property && isEditing) {
      setFormData({
        title: property.title || "",
        description: property.description || "",
        price: property.price?.toString() || "",
        currency: property.currency || "USD",
        propertyType: property.propertyType || "casa",
        status: property.status || "venta",
        address: property.address || "",
        city: property.city || "",
        neighborhood: "",
        bedrooms: property.bedrooms?.toString() || "",
        bathrooms: property.bathrooms?.toString() || "",
        area: property.area?.toString() || "",
        parking: property.parking?.toString() || "",
        yearBuilt: property.yearBuilt?.toString() || "",
        whatsappNumber: property.whatsappNumber || "",
        featured: property.featured || false,
        images: (property.images as string[]) || [],
        videoUrl: property.videoUrl || "",
        latitude: property.latitude?.toString() || "",
        longitude: property.longitude?.toString() || "",
        // Campos rurales
        hectares: property.hectares?.toString() || "",
        soilType: property.soilType || "",
        hasWater: property.hasWater || false,
        hasElectricity: property.hasElectricity || false,
        hasGas: property.hasGas || false,
        hasInternet: property.hasInternet || false,
        hasSewage: property.hasSewage || false,
        distanceToCity: property.distanceToCity?.toString() || "",
        roadAccess: property.roadAccess || "",
        // Campos para Edificios
        totalUnits: (property as any).totalUnits?.toString() || "",
        totalFloors: (property as any).totalFloors?.toString() || "",
        occupancyRate: (property as any).occupancyRate?.toString() || "",
        monthlyIncome: (property as any).monthlyIncome?.toString() || "",
        // Campos para Garajes
        vehicleCapacity: (property as any).vehicleCapacity?.toString() || "",
        garageType: (property as any).garageType || "",
        hasSecurityGate: (property as any).hasSecurityGate || false,
        has24hSecurity: (property as any).has24hSecurity || false,
        // Campos para Depósitos
        ceilingHeight: (property as any).ceilingHeight?.toString() || "",
        hasTruckAccess: (property as any).hasTruckAccess || false,
        hasLoadingDock: (property as any).hasLoadingDock || false,
        floorType: (property as any).floorType || "",
        // Campos para PH
        unitsInComplex: (property as any).unitsInComplex?.toString() || "",
        monthlyExpenses: (property as any).monthlyExpenses?.toString() || "",
        hasCommonAreas: (property as any).hasCommonAreas || false,
        hasPool: (property as any).hasPool || false,
        hasBBQ: (property as any).hasBBQ || false,
      });
    }
  }, [property, isEditing]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData({
        title: "",
        description: "",
        price: "",
        currency: "USD",
        propertyType: "casa",
        status: "venta",
        address: "",
        city: "",
        neighborhood: "",
        bedrooms: "",
        bathrooms: "",
        area: "",
        parking: "",
        yearBuilt: "",
        whatsappNumber: "",
        featured: false,
        images: [],
        videoUrl: "",
        latitude: "",
        longitude: "",
        // Campos rurales
        hectares: "",
        soilType: "",
        hasWater: false,
        hasElectricity: false,
        hasGas: false,
        hasInternet: false,
        hasSewage: false,
        distanceToCity: "",
        roadAccess: "",
        // Campos para Edificios
        totalUnits: "",
        totalFloors: "",
        occupancyRate: "",
        monthlyIncome: "",
        // Campos para Garajes
        vehicleCapacity: "",
        garageType: "",
        hasSecurityGate: false,
        has24hSecurity: false,
        // Campos para Depósitos
        ceilingHeight: "",
        hasTruckAccess: false,
        hasLoadingDock: false,
        floorType: "",
        // Campos para PH
        unitsInComplex: "",
        monthlyExpenses: "",
        hasCommonAreas: false,
        hasPool: false,
        hasBBQ: false,
      });
      setNewImageUrl("");
    }
  }, [open]);

  // Update mutation
  const updateMutation = trpc.properties.update.useMutation({
    onSuccess: () => {
      toast.success("Propiedad actualizada correctamente");
      utils.properties.getAll.invalidate();
      utils.properties.getById.invalidate({ id: propertyId });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(`Error al actualizar: ${error.message}`);
    },
  });

  // Create mutation
  const createMutation = trpc.properties.create.useMutation({
    onSuccess: () => {
      toast.success("Propiedad creada correctamente");
      utils.properties.getAll.invalidate();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(`Error al crear: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      title: formData.title,
      description: formData.description || "",
      price: parseFloat(formData.price),
      currency: formData.currency,
      propertyType: formData.propertyType as "casa" | "apartamento" | "terreno" | "chacra" | "comercial" | "oficina",
      status: formData.status as "venta" | "alquiler" | "alquiler_temporal" | "proyecto" | "vendido" | "alquilado",
      address: formData.address,
      city: formData.city,
      bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : undefined,
      bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : undefined,
      area: formData.area ? parseFloat(formData.area) : undefined,
      parking: formData.parking ? parseInt(formData.parking) : undefined,
      yearBuilt: formData.yearBuilt ? parseInt(formData.yearBuilt) : undefined,
      whatsappNumber: formData.whatsappNumber || undefined,
      featured: formData.featured,
      images: formData.images,
      videoUrl: formData.videoUrl || undefined,
      latitude: formData.latitude || undefined,
      longitude: formData.longitude || undefined,
      // Campos rurales
      hectares: formData.hectares ? parseFloat(formData.hectares) : undefined,
      soilType: formData.soilType && formData.soilType !== "" ? (formData.soilType as "agricola" | "ganadero" | "mixto" | "forestal" | "humedal" | "rocoso" | "arenoso" | "otro") : undefined,
      hasWater: formData.hasWater,
      hasElectricity: formData.hasElectricity,
      hasGas: formData.hasGas,
      hasInternet: formData.hasInternet,
      hasSewage: formData.hasSewage,
      distanceToCity: formData.distanceToCity ? parseInt(formData.distanceToCity) : undefined,
      roadAccess: formData.roadAccess && formData.roadAccess !== "" ? (formData.roadAccess as "asfalto" | "balasto" | "tierra" | "sin_acceso") : undefined,
    };

    if (isEditing && propertyId) {
      updateMutation.mutate({ id: propertyId, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const addImage = () => {
    if (newImageUrl.trim()) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, newImageUrl.trim()],
      }));
      setNewImageUrl("");
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // Image reordering functions
  const handleImageDragStart = (e: React.DragEvent, index: number) => {
    setDraggedImageIndex(index);
    e.dataTransfer.effectAllowed = "move";
    // Add a custom drag image
    const target = e.currentTarget as HTMLElement;
    e.dataTransfer.setDragImage(target, 50, 50);
  };

  const handleImageDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (draggedImageIndex !== null && draggedImageIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleImageDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleImageDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedImageIndex === null || draggedImageIndex === dropIndex) {
      setDraggedImageIndex(null);
      setDragOverIndex(null);
      return;
    }

    setFormData((prev) => {
      const newImages = [...prev.images];
      const [draggedImage] = newImages.splice(draggedImageIndex, 1);
      newImages.splice(dropIndex, 0, draggedImage);
      return { ...prev, images: newImages };
    });

    setDraggedImageIndex(null);
    setDragOverIndex(null);
    
    if (dropIndex === 0) {
      toast.success("Imagen establecida como principal");
    }
  };

  const handleImageDragEnd = () => {
    setDraggedImageIndex(null);
    setDragOverIndex(null);
  };

  // Upload image mutation
  const uploadImageMutation = trpc.properties.uploadImage.useMutation({
    onSuccess: (data) => {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, data.url],
      }));
    },
    onError: (error) => {
      toast.error(`Error al subir imagen: ${error.message}`);
    },
  });

  // Handle file upload
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const uploadPromises: Promise<void>[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} no es una imagen válida`);
        continue;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} excede el límite de 5MB`);
        continue;
      }

      // Convert to base64 and upload
      const promise = new Promise<void>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const base64 = (reader.result as string).split(",")[1];
            await uploadImageMutation.mutateAsync({
              fileName: file.name,
              fileData: base64,
              contentType: file.type,
            });
            resolve();
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });

      uploadPromises.push(promise);
    }

    try {
      await Promise.all(uploadPromises);
      toast.success(`${uploadPromises.length} imagen${uploadPromises.length > 1 ? "es" : ""} subida${uploadPromises.length > 1 ? "s" : ""} correctamente`);
    } catch (error) {
      // Individual errors are already handled
    } finally {
      setIsUploading(false);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileUpload(e.dataTransfer.files);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileUpload(e.target.files);
    // Reset input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const isLoading = updateMutation.isPending || createMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Propiedad" : "Nueva Propiedad"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica los datos de la propiedad"
              : "Completa los datos para crear una nueva propiedad"}
          </DialogDescription>
        </DialogHeader>

        {propertyLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Información Básica</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="title">Título *</Label>
                  <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Ej: Casa moderna en Carrasco"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe la propiedad..."
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="propertyType">Tipo de Propiedad *</Label>
                  <Select
                    value={formData.propertyType}
                    onValueChange={(value) => handleSelectChange("propertyType", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROPERTY_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="status">Estado *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleSelectChange("status", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="price">Precio *</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="150000"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="currency">Moneda *</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => handleSelectChange("currency", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCY_OPTIONS.map((curr) => (
                        <SelectItem key={curr.value} value={curr.value}>
                          {curr.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Ubicación</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="address">Dirección *</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Ej: Av. Italia 1234"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="city">Ciudad *</Label>
                  <Select
                    value={formData.city || "select"}
                    onValueChange={(value) => {
                      handleSelectChange("city", value === "select" ? "" : value);
                      handleSelectChange("neighborhood", "");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar ciudad" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="select" disabled>Seleccionar ciudad</SelectItem>
                      {citiesList.map((city) => (
                        <SelectItem key={city.id} value={city.name}>
                          {city.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="neighborhood">Barrio</Label>
                  <Select
                    value={formData.neighborhood || "select"}
                    onValueChange={(value) => handleSelectChange("neighborhood", value === "select" ? "" : value)}
                    disabled={!selectedCityId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={selectedCityId ? "Seleccionar barrio" : "Primero seleccione ciudad"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="select" disabled>Seleccionar barrio</SelectItem>
                      {neighborhoodsList.map((neighborhood) => (
                        <SelectItem key={neighborhood.id} value={neighborhood.name}>
                          {neighborhood.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-2">
                  <div className="flex items-center gap-2 mb-2">
                    <Navigation className="h-4 w-4 text-[#2E3376]" />
                    <Label className="font-semibold">Ubicación en el Mapa</Label>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">
                    Haz clic en el botón para seleccionar la ubicación de la propiedad en el mapa, o busca una dirección.
                  </p>
                  <LocationPicker
                    latitude={formData.latitude}
                    longitude={formData.longitude}
                    onLocationChange={(lat, lng) => {
                      setFormData(prev => ({
                        ...prev,
                        latitude: lat,
                        longitude: lng,
                      }));
                    }}
                  />
                  {formData.latitude && formData.longitude && (
                    <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span className="font-mono">{formData.latitude}, {formData.longitude}</span>
                      <a
                        href={`https://www.google.com/maps?q=${formData.latitude},${formData.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline ml-2"
                      >
                        Ver en Google Maps
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Características</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="bedrooms">Dormitorios</Label>
                  <Input
                    id="bedrooms"
                    name="bedrooms"
                    type="number"
                    min="0"
                    value={formData.bedrooms}
                    onChange={handleInputChange}
                    placeholder="3"
                  />
                </div>

                <div>
                  <Label htmlFor="bathrooms">Baños</Label>
                  <Input
                    id="bathrooms"
                    name="bathrooms"
                    type="number"
                    min="0"
                    value={formData.bathrooms}
                    onChange={handleInputChange}
                    placeholder="2"
                  />
                </div>

                <div>
                  <Label htmlFor="area">Área (m²)</Label>
                  <Input
                    id="area"
                    name="area"
                    type="number"
                    min="0"
                    value={formData.area}
                    onChange={handleInputChange}
                    placeholder="150"
                  />
                </div>

                <div>
                  <Label htmlFor="parking">Estacionamiento</Label>
                  <Input
                    id="parking"
                    name="parking"
                    type="number"
                    min="0"
                    value={formData.parking}
                    onChange={handleInputChange}
                    placeholder="2"
                  />
                </div>

                <div>
                  <Label htmlFor="yearBuilt">Año de Construcción</Label>
                  <Input
                    id="yearBuilt"
                    name="yearBuilt"
                    type="number"
                    min="1900"
                    max={new Date().getFullYear()}
                    value={formData.yearBuilt}
                    onChange={handleInputChange}
                    placeholder="2020"
                  />
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Contacto</h3>
              
              <div>
                <Label htmlFor="whatsappNumber">Número de WhatsApp</Label>
                <Input
                  id="whatsappNumber"
                  name="whatsappNumber"
                  value={formData.whatsappNumber}
                  onChange={handleInputChange}
                  placeholder="+598 99 123 456"
                />
              </div>
            </div>

            {/* Rural Properties - Only show for chacra or terreno */}
            {(formData.propertyType === "chacra" || formData.propertyType === "terreno") && (
              <div className="space-y-4 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                <h3 className="font-semibold text-lg text-green-800 dark:text-green-200">Características Rurales</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="hectares">Hectáreas</Label>
                    <Input
                      id="hectares"
                      name="hectares"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.hectares}
                      onChange={handleInputChange}
                      placeholder="5.5"
                    />
                  </div>

                  <div>
                    <Label htmlFor="soilType">Tipo de Suelo</Label>
                    <Select
                      value={formData.soilType || "select"}
                      onValueChange={(value) => handleSelectChange("soilType", value === "select" ? "" : value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="select" disabled>Seleccionar</SelectItem>
                        {SOIL_TYPES.map((soil) => (
                          <SelectItem key={soil.value} value={soil.value}>
                            {soil.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="roadAccess">Acceso Vial</Label>
                    <Select
                      value={formData.roadAccess || "select"}
                      onValueChange={(value) => handleSelectChange("roadAccess", value === "select" ? "" : value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="select" disabled>Seleccionar</SelectItem>
                        {ROAD_ACCESS_OPTIONS.map((road) => (
                          <SelectItem key={road.value} value={road.value}>
                            {road.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="distanceToCity">Distancia a Ciudad (km)</Label>
                    <Input
                      id="distanceToCity"
                      name="distanceToCity"
                      type="number"
                      min="0"
                      value={formData.distanceToCity}
                      onChange={handleInputChange}
                      placeholder="30"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <Label className="text-sm font-medium mb-3 block">Servicios Disponibles</Label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasWater"
                        checked={formData.hasWater}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasWater: checked }))}
                      />
                      <Label htmlFor="hasWater" className="text-sm">Agua</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasElectricity"
                        checked={formData.hasElectricity}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasElectricity: checked }))}
                      />
                      <Label htmlFor="hasElectricity" className="text-sm">Electricidad</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasGas"
                        checked={formData.hasGas}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasGas: checked }))}
                      />
                      <Label htmlFor="hasGas" className="text-sm">Gas</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasInternet"
                        checked={formData.hasInternet}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasInternet: checked }))}
                      />
                      <Label htmlFor="hasInternet" className="text-sm">Internet</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasSewage"
                        checked={formData.hasSewage}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasSewage: checked }))}
                      />
                      <Label htmlFor="hasSewage" className="text-sm">Saneamiento</Label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Edificio Properties */}
            {formData.propertyType === "edificio" && (
              <div className="space-y-4 p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
                <h3 className="font-semibold text-lg text-purple-800 dark:text-purple-200">Características del Edificio</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="totalUnits">Número de Unidades</Label>
                    <Input
                      id="totalUnits"
                      name="totalUnits"
                      type="number"
                      min="1"
                      value={formData.totalUnits}
                      onChange={handleInputChange}
                      placeholder="12"
                    />
                  </div>

                  <div>
                    <Label htmlFor="totalFloors">Pisos Totales</Label>
                    <Input
                      id="totalFloors"
                      name="totalFloors"
                      type="number"
                      min="1"
                      value={formData.totalFloors}
                      onChange={handleInputChange}
                      placeholder="6"
                    />
                  </div>

                  <div>
                    <Label htmlFor="occupancyRate">Tasa de Ocupación (%)</Label>
                    <Input
                      id="occupancyRate"
                      name="occupancyRate"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.occupancyRate}
                      onChange={handleInputChange}
                      placeholder="85"
                    />
                  </div>

                  <div>
                    <Label htmlFor="monthlyIncome">Ingreso Mensual (USD)</Label>
                    <Input
                      id="monthlyIncome"
                      name="monthlyIncome"
                      type="number"
                      min="0"
                      value={formData.monthlyIncome}
                      onChange={handleInputChange}
                      placeholder="12500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Garage Properties */}
            {formData.propertyType === "garage" && (
              <div className="space-y-4 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h3 className="font-semibold text-lg text-blue-800 dark:text-blue-200">Características del Garage</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="vehicleCapacity">Capacidad de Vehículos</Label>
                    <Input
                      id="vehicleCapacity"
                      name="vehicleCapacity"
                      type="number"
                      min="1"
                      value={formData.vehicleCapacity}
                      onChange={handleInputChange}
                      placeholder="2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="garageType">Tipo de Garage</Label>
                    <Select
                      value={formData.garageType || "select"}
                      onValueChange={(value) => handleSelectChange("garageType", value === "select" ? "" : value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="select" disabled>Seleccionar</SelectItem>
                        {GARAGE_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-4">
                  <Label className="text-sm font-medium mb-3 block">Seguridad</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasSecurityGate"
                        checked={formData.hasSecurityGate}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasSecurityGate: checked }))}
                      />
                      <Label htmlFor="hasSecurityGate" className="text-sm">Portón Automático</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="has24hSecurity"
                        checked={formData.has24hSecurity}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, has24hSecurity: checked }))}
                      />
                      <Label htmlFor="has24hSecurity" className="text-sm">Seguridad 24hs</Label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Deposito Properties */}
            {formData.propertyType === "deposito" && (
              <div className="space-y-4 p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
                <h3 className="font-semibold text-lg text-orange-800 dark:text-orange-200">Características del Depósito</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="ceilingHeight">Altura Libre (metros)</Label>
                    <Input
                      id="ceilingHeight"
                      name="ceilingHeight"
                      type="number"
                      step="0.1"
                      min="0"
                      value={formData.ceilingHeight}
                      onChange={handleInputChange}
                      placeholder="8.0"
                    />
                  </div>

                  <div>
                    <Label htmlFor="floorType">Tipo de Piso</Label>
                    <Select
                      value={formData.floorType || "select"}
                      onValueChange={(value) => handleSelectChange("floorType", value === "select" ? "" : value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="select" disabled>Seleccionar</SelectItem>
                        {FLOOR_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-4">
                  <Label className="text-sm font-medium mb-3 block">Accesos</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasTruckAccess"
                        checked={formData.hasTruckAccess}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasTruckAccess: checked }))}
                      />
                      <Label htmlFor="hasTruckAccess" className="text-sm">Acceso para Camiones</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasLoadingDock"
                        checked={formData.hasLoadingDock}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasLoadingDock: checked }))}
                      />
                      <Label htmlFor="hasLoadingDock" className="text-sm">Dock de Carga</Label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PH Properties */}
            {formData.propertyType === "ph" && (
              <div className="space-y-4 p-4 bg-teal-50 dark:bg-teal-950/20 rounded-lg border border-teal-200 dark:border-teal-800">
                <h3 className="font-semibold text-lg text-teal-800 dark:text-teal-200">Características del PH</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="unitsInComplex">Unidades en el Complejo</Label>
                    <Input
                      id="unitsInComplex"
                      name="unitsInComplex"
                      type="number"
                      min="1"
                      value={formData.unitsInComplex}
                      onChange={handleInputChange}
                      placeholder="24"
                    />
                  </div>

                  <div>
                    <Label htmlFor="monthlyExpenses">Expensas Mensuales (USD)</Label>
                    <Input
                      id="monthlyExpenses"
                      name="monthlyExpenses"
                      type="number"
                      min="0"
                      value={formData.monthlyExpenses}
                      onChange={handleInputChange}
                      placeholder="450"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <Label className="text-sm font-medium mb-3 block">Amenities</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasCommonAreas"
                        checked={formData.hasCommonAreas}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasCommonAreas: checked }))}
                      />
                      <Label htmlFor="hasCommonAreas" className="text-sm">Áreas Comunes</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasPool"
                        checked={formData.hasPool}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasPool: checked }))}
                      />
                      <Label htmlFor="hasPool" className="text-sm">Piscina</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasBBQ"
                        checked={formData.hasBBQ}
                        onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, hasBBQ: checked }))}
                      />
                      <Label htmlFor="hasBBQ" className="text-sm">Parrillero</Label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Video */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Video</h3>
              <div>
                <Label htmlFor="videoUrl">URL del Video (YouTube, Vimeo o archivo directo)</Label>
                <Input
                  id="videoUrl"
                  name="videoUrl"
                  value={formData.videoUrl}
                  onChange={handleInputChange}
                  placeholder="Ej: https://www.youtube.com/watch?v=... o https://vimeo.com/..."
                />
                <p className="text-xs text-muted-foreground mt-1">
                  El video se mostrará al inicio de la galería de imágenes
                </p>
              </div>
            </div>

            {/* Images */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Imágenes</h3>
              
              {/* Drag and drop zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileInputChange}
                  className="hidden"
                  id="image-upload"
                />
                
                <div className="flex flex-col items-center justify-center gap-3 text-center">
                  {isUploading ? (
                    <>
                      <Loader2 className="h-10 w-10 text-primary animate-spin" />
                      <p className="text-sm text-muted-foreground">Subiendo imágenes...</p>
                    </>
                  ) : (
                    <>
                      <ImagePlus className={`h-10 w-10 ${
                        isDragging ? "text-primary" : "text-muted-foreground"
                      }`} />
                      <div>
                        <p className="text-sm font-medium">
                          Arrastra y suelta imágenes aquí
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          o haz clic para seleccionar archivos (máx. 5MB por imagen)
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Seleccionar archivos
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* URL input as alternative */}
              <div className="flex gap-2">
                <Input
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="O pega una URL de imagen"
                  className="flex-1"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addImage();
                    }
                  }}
                />
                <Button type="button" onClick={addImage} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar URL
                </Button>
              </div>
              
              {/* Existing images display with drag & drop reordering */}
              {formData.images.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {formData.images.length} imagen{formData.images.length !== 1 ? "es" : ""} cargada{formData.images.length !== 1 ? "s" : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Arrastra para reordenar
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {formData.images.map((url, index) => (
                      <div 
                        key={`${url}-${index}`}
                        draggable
                        onDragStart={(e) => handleImageDragStart(e, index)}
                        onDragOver={(e) => handleImageDragOver(e, index)}
                        onDragLeave={handleImageDragLeave}
                        onDrop={(e) => handleImageDrop(e, index)}
                        onDragEnd={handleImageDragEnd}
                        className={`relative group aspect-square rounded-lg overflow-hidden border-2 transition-all cursor-grab active:cursor-grabbing ${
                          draggedImageIndex === index
                            ? "opacity-50 border-primary scale-95"
                            : dragOverIndex === index
                            ? "border-primary border-dashed bg-primary/10 scale-105"
                            : "border-border hover:border-primary"
                        }`}
                      >
                        {/* Drag handle indicator */}
                        <div className="absolute top-2 left-2 z-10 bg-black/50 rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <GripVertical className="h-4 w-4 text-white" />
                        </div>
                        <img
                          src={url}
                          alt={`Imagen ${index + 1}`}
                          className="w-full h-full object-cover pointer-events-none"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "https://via.placeholder.com/200x200?text=Error";
                          }}
                        />
                        {/* Overlay with image number */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                          <span className={`text-xs font-medium ${
                            index === 0 ? "text-yellow-400" : "text-white"
                          }`}>
                            {index === 0 ? "★ Principal" : `#${index + 1}`}
                          </span>
                        </div>
                        {/* Delete button */}
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImage(index);
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  {formData.images.length > 1 && (
                    <p className="text-xs text-muted-foreground text-center">
                      La primera imagen será la imagen principal de la propiedad
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Featured */}
            <div className="flex items-center gap-2">
              <Switch
                id="featured"
                checked={formData.featured}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, featured: checked }))
                }
              />
              <Label htmlFor="featured">Propiedad destacada</Label>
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
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditing ? "Guardando..." : "Creando..."}
                  </>
                ) : isEditing ? (
                  "Guardar Cambios"
                ) : (
                  "Crear Propiedad"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
