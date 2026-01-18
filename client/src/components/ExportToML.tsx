import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Copy, ExternalLink, Check, FileJson } from "lucide-react";

interface Property {
  id: number;
  title: string;
  description: string | null;
  price: number;
  currency: string;
  propertyType: string;
  status: string;
  bedrooms: number | null;
  bathrooms: number | null;
  area: number | null;
  totalArea: number | null;
  address: string | null;
  city: string | null;
  neighborhood: string | null;
  latitude: number | null;
  longitude: number | null;
  images: string[];
  parkingSpaces: number | null;
  hasPool: boolean | null;
  hasGarden: boolean | null;
  hasGarage: boolean | null;
  hasSecurity: boolean | null;
  isFurnished: boolean | null;
  allowsPets: boolean | null;
  maintenanceFee: number | null;
}

interface ExportToMLProps {
  property: Property;
}

// Mapeo de tipos de propiedad a categorías de ML Uruguay
const propertyTypeToMLCategory: Record<string, { id: string; name: string }> = {
  casa: { id: "MLU1472", name: "Casas" },
  apartamento: { id: "MLU1459", name: "Apartamentos" },
  terreno: { id: "MLU1492", name: "Terrenos" },
  local_comercial: { id: "MLU1504", name: "Locales Comerciales" },
  oficina: { id: "MLU1511", name: "Oficinas" },
  chacra: { id: "MLU1500", name: "Campos y Chacras" },
};

// Mapeo de estados a operación de ML
const statusToOperation: Record<string, string> = {
  venta: "Venta",
  alquiler: "Alquiler",
  alquiler_temporal: "Alquiler temporal",
};

export function ExportToML({ property }: ExportToMLProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  

  // Generar el JSON para Mercado Libre
  const generateMLJson = () => {
    const category = propertyTypeToMLCategory[property.propertyType] || {
      id: "MLU1459",
      name: "Apartamentos",
    };

    const operation = statusToOperation[property.status] || "Venta";

    // Construir título según formato recomendado de ML
    const mlTitle = `${operation} ${category.name.slice(0, -1)} ${property.bedrooms || ""} dormitorios ${property.neighborhood || property.city || ""}`.trim().slice(0, 60);

    // Construir atributos
    const attributes: Array<{ id: string; value_name: string }> = [];

    if (property.bedrooms) {
      attributes.push({ id: "BEDROOMS", value_name: String(property.bedrooms) });
      attributes.push({ id: "ROOMS", value_name: String(property.bedrooms + 1) }); // Ambientes = dormitorios + 1
    }

    if (property.bathrooms) {
      attributes.push({ id: "FULL_BATHROOMS", value_name: String(property.bathrooms) });
    }

    if (property.area) {
      attributes.push({ id: "COVERED_AREA", value_name: `${property.area} m²` });
    }

    if (property.totalArea) {
      attributes.push({ id: "TOTAL_AREA", value_name: `${property.totalArea} m²` });
    }

    if (property.parkingSpaces !== null) {
      attributes.push({ id: "PARKING_LOTS", value_name: String(property.parkingSpaces || 0) });
    }

    // Atributos booleanos
    if (property.isFurnished !== null) {
      attributes.push({ id: "FURNISHED", value_name: property.isFurnished ? "Sí" : "No" });
    }

    if (property.allowsPets !== null) {
      attributes.push({ id: "IS_SUITABLE_FOR_PETS", value_name: property.allowsPets ? "Sí" : "No" });
    }

    if (property.maintenanceFee !== null) {
      attributes.push({ id: "MAINTENANCE_FEE", value_name: String(property.maintenanceFee) });
    }

    // Amenidades
    if (property.hasPool) {
      attributes.push({ id: "HAS_SWIMMING_POOL", value_name: "Sí" });
    }

    if (property.hasGarden) {
      attributes.push({ id: "HAS_GARDEN", value_name: "Sí" });
    }

    if (property.hasSecurity) {
      attributes.push({ id: "HAS_SECURITY", value_name: "Sí" });
    }

    // Construir objeto JSON para ML
    const mlJson = {
      title: mlTitle,
      category_id: category.id,
      price: property.price,
      currency_id: property.currency === "USD" ? "USD" : "UYU",
      available_quantity: 1,
      buying_mode: "classified",
      listing_type_id: "silver", // Puede ser: free, bronze, silver, gold, gold_special
      condition: "not_specified",
      channels: ["marketplace"],
      pictures: property.images.slice(0, 12).map((url) => ({ source: url })),
      location: {
        address_line: property.address || "",
        neighborhood: {
          name: property.neighborhood || "",
        },
        city: {
          name: property.city || "",
        },
        state: {
          name: "Uruguay",
        },
        country: {
          id: "UY",
        },
        ...(property.latitude && property.longitude
          ? {
              latitude: property.latitude,
              longitude: property.longitude,
            }
          : {}),
      },
      seller_contact: {
        contact: "Botta Propiedades",
        area_code: "598",
        phone: "97300128",
        area_code2: "598",
        phone2: "97300128", // WhatsApp
        email: "info@bottapropiedades.com.uy",
      },
      attributes,
      description: {
        plain_text: property.description || "",
      },
    };

    return mlJson;
  };

  const mlJson = generateMLJson();
  const jsonString = JSON.stringify(mlJson, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      toast.success("¡Copiado!", {
        description: "El JSON ha sido copiado al portapapeles",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Error", {
        description: "No se pudo copiar al portapapeles",
      });
    }
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `propiedad-${property.id}-mercadolibre.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Descargado", {
      description: "El archivo JSON ha sido descargado",
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="gap-2 border-yellow-500 text-yellow-600 hover:bg-yellow-50 hover:text-yellow-700"
        >
          <img
            src="https://http2.mlstatic.com/frontend-assets/ml-web-navigation/ui-navigation/6.6.92/mercadolibre/favicon.svg"
            alt="ML"
            className="h-4 w-4"
          />
          Exportar a ML
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <img
              src="https://http2.mlstatic.com/frontend-assets/ml-web-navigation/ui-navigation/6.6.92/mercadolibre/favicon.svg"
              alt="ML"
              className="h-6 w-6"
            />
            Exportar a Mercado Libre Uruguay
          </DialogTitle>
          <DialogDescription>
            Genera el JSON de tu propiedad para publicar en Mercado Libre
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="json" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="json">JSON para ML</TabsTrigger>
            <TabsTrigger value="instructions">Instrucciones</TabsTrigger>
          </TabsList>

          <TabsContent value="json" className="flex-1 overflow-hidden flex flex-col gap-4">
            <div className="flex gap-2">
              <Button onClick={handleCopy} variant="default" className="gap-2">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "¡Copiado!" : "Copiar JSON"}
              </Button>
              <Button onClick={handleDownload} variant="outline" className="gap-2">
                <FileJson className="h-4 w-4" />
                Descargar archivo
              </Button>
            </div>

            <div className="flex-1 overflow-auto bg-slate-950 rounded-lg p-4">
              <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
                {jsonString}
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="instructions" className="flex-1 overflow-auto">
            <div className="space-y-4 text-sm">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">
                  Cómo publicar en Mercado Libre Uruguay
                </h4>
                <ol className="list-decimal list-inside space-y-2 text-blue-700">
                  <li>
                    Inicia sesión en{" "}
                    <a
                      href="https://www.mercadolibre.com.uy/publicar"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-medium"
                    >
                      Mercado Libre Uruguay
                    </a>
                  </li>
                  <li>Selecciona la categoría "Inmuebles"</li>
                  <li>Completa el formulario con los datos de la propiedad</li>
                  <li>Sube las imágenes (mínimo 6 para casas/apartamentos)</li>
                  <li>Revisa y publica tu anuncio</li>
                </ol>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">
                  Datos de tu propiedad para copiar
                </h4>
                <div className="space-y-2 text-yellow-700">
                  <p>
                    <strong>Título sugerido:</strong> {mlJson.title}
                  </p>
                  <p>
                    <strong>Precio:</strong> {mlJson.currency_id} {mlJson.price.toLocaleString()}
                  </p>
                  <p>
                    <strong>Categoría:</strong>{" "}
                    {propertyTypeToMLCategory[property.propertyType]?.name || "Apartamentos"}
                  </p>
                  <p>
                    <strong>Ubicación:</strong> {property.neighborhood}, {property.city}
                  </p>
                  {property.bedrooms && (
                    <p>
                      <strong>Dormitorios:</strong> {property.bedrooms}
                    </p>
                  )}
                  {property.bathrooms && (
                    <p>
                      <strong>Baños:</strong> {property.bathrooms}
                    </p>
                  )}
                  {property.area && (
                    <p>
                      <strong>Superficie:</strong> {property.area} m²
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-2">Imágenes para subir</h4>
                <p className="text-green-700 mb-2">
                  Copia estas URLs o descarga las imágenes para subirlas a ML:
                </p>
                <div className="space-y-1 max-h-32 overflow-auto">
                  {property.images.slice(0, 12).map((url, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs">
                      <span className="text-green-600">#{index + 1}</span>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-700 underline truncate flex-1"
                      >
                        {url}
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-center pt-4">
                <Button asChild className="gap-2 bg-yellow-400 hover:bg-yellow-500 text-black">
                  <a
                    href="https://www.mercadolibre.com.uy/publicar"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Ir a Mercado Libre Uruguay
                  </a>
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
