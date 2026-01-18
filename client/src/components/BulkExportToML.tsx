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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Copy, ExternalLink, Check, FileJson, Package } from "lucide-react";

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
  address: string | null;
  city: string | null;
  neighborhood: string | null;
  latitude: string | null;
  longitude: string | null;
  images: string[] | null;
}

interface BulkExportToMLProps {
  properties: Property[];
  onClearSelection?: () => void;
}

// Mapeo de tipos de propiedad a categorías de ML Uruguay
const propertyTypeToMLCategory: Record<string, { id: string; name: string }> = {
  casa: { id: "MLU1472", name: "Casas" },
  apartamento: { id: "MLU1459", name: "Apartamentos" },
  terreno: { id: "MLU1492", name: "Terrenos" },
  local_comercial: { id: "MLU1504", name: "Locales Comerciales" },
  comercial: { id: "MLU1504", name: "Locales Comerciales" },
  oficina: { id: "MLU1511", name: "Oficinas" },
  chacra: { id: "MLU1500", name: "Campos y Chacras" },
};

// Mapeo de estados a operación de ML
const statusToOperation: Record<string, string> = {
  venta: "Venta",
  alquiler: "Alquiler",
  alquiler_temporal: "Alquiler temporal",
};

export function BulkExportToML({ properties, onClearSelection }: BulkExportToMLProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Generar el JSON para una propiedad individual
  const generateMLJsonForProperty = (property: Property) => {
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
      attributes.push({ id: "ROOMS", value_name: String(property.bedrooms + 1) });
    }

    if (property.bathrooms) {
      attributes.push({ id: "FULL_BATHROOMS", value_name: String(property.bathrooms) });
    }

    if (property.area) {
      attributes.push({ id: "COVERED_AREA", value_name: `${property.area} m²` });
    }

    // Construir objeto JSON para ML
    return {
      title: mlTitle,
      category_id: category.id,
      price: property.price,
      currency_id: property.currency === "USD" ? "USD" : "UYU",
      available_quantity: 1,
      buying_mode: "classified",
      listing_type_id: "silver",
      condition: "not_specified",
      channels: ["marketplace"],
      pictures: (property.images || []).slice(0, 12).map((url) => ({ source: url })),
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
              latitude: parseFloat(property.latitude),
              longitude: parseFloat(property.longitude),
            }
          : {}),
      },
      seller_contact: {
        contact: "Botta Propiedades",
        area_code: "598",
        phone: "97300128",
        area_code2: "598",
        phone2: "97300128",
        email: "info@bottapropiedades.com.uy",
      },
      attributes,
      description: {
        plain_text: property.description || "",
      },
      // Metadata para identificar la propiedad original
      _botta_id: property.id,
      _botta_title: property.title,
    };
  };

  // Generar JSON para todas las propiedades seleccionadas
  const generateBulkMLJson = () => {
    return {
      export_date: new Date().toISOString(),
      total_properties: properties.length,
      source: "Botta Propiedades",
      website: "https://bottapropiedades.com.uy",
      items: properties.map(generateMLJsonForProperty),
    };
  };

  const bulkJson = generateBulkMLJson();
  const jsonString = JSON.stringify(bulkJson, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      toast.success("¡Copiado!", {
        description: `JSON de ${properties.length} propiedades copiado al portapapeles`,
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
    a.download = `botta-propiedades-mercadolibre-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Descargado", {
      description: `Archivo con ${properties.length} propiedades descargado`,
    });
  };

  const handleClose = () => {
    setOpen(false);
    if (onClearSelection) {
      onClearSelection();
    }
  };

  if (properties.length === 0) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="gap-2 border-yellow-500 text-yellow-600 hover:bg-yellow-50 hover:text-yellow-700"
        >
          <Package className="h-4 w-4" />
          Exportar a ML
          <Badge variant="secondary" className="ml-1">
            {properties.length}
          </Badge>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <img
              src="https://http2.mlstatic.com/frontend-assets/ml-web-navigation/ui-navigation/6.6.92/mercadolibre/favicon.svg"
              alt="ML"
              className="h-6 w-6"
            />
            Exportación Masiva a Mercado Libre Uruguay
          </DialogTitle>
          <DialogDescription>
            Exportando {properties.length} propiedades seleccionadas
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="preview" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="preview">Vista Previa</TabsTrigger>
            <TabsTrigger value="json">JSON Completo</TabsTrigger>
            <TabsTrigger value="instructions">Instrucciones</TabsTrigger>
          </TabsList>

          <TabsContent value="preview" className="flex-1 overflow-auto">
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">
                  Resumen de Exportación
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center p-2 bg-white rounded">
                    <div className="text-2xl font-bold text-blue-600">{properties.length}</div>
                    <div className="text-gray-500">Propiedades</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded">
                    <div className="text-2xl font-bold text-green-600">
                      {properties.filter(p => p.status === "venta").length}
                    </div>
                    <div className="text-gray-500">En Venta</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded">
                    <div className="text-2xl font-bold text-orange-600">
                      {properties.filter(p => p.status === "alquiler" || p.status === "alquiler_temporal").length}
                    </div>
                    <div className="text-gray-500">En Alquiler</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded">
                    <div className="text-2xl font-bold text-purple-600">
                      {properties.reduce((acc, p) => acc + (p.images?.length || 0), 0)}
                    </div>
                    <div className="text-gray-500">Imágenes</div>
                  </div>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3 font-medium">#</th>
                      <th className="text-left p-3 font-medium">Propiedad</th>
                      <th className="text-left p-3 font-medium">Tipo</th>
                      <th className="text-left p-3 font-medium">Estado</th>
                      <th className="text-right p-3 font-medium">Precio</th>
                      <th className="text-center p-3 font-medium">Imágenes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map((property, index) => (
                      <tr key={property.id} className="border-t">
                        <td className="p-3 text-gray-500">{index + 1}</td>
                        <td className="p-3">
                          <div className="font-medium truncate max-w-[200px]">{property.title}</div>
                          <div className="text-xs text-gray-500">{property.neighborhood}, {property.city}</div>
                        </td>
                        <td className="p-3">
                          <Badge variant="outline" className="capitalize">
                            {property.propertyType.replace("_", " ")}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge 
                            variant={property.status === "venta" ? "default" : "secondary"}
                            className="capitalize"
                          >
                            {property.status.replace("_", " ")}
                          </Badge>
                        </td>
                        <td className="p-3 text-right font-medium">
                          {property.currency} {property.price.toLocaleString()}
                        </td>
                        <td className="p-3 text-center">
                          {property.images?.length || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex gap-2 justify-center">
                <Button onClick={handleCopy} variant="default" className="gap-2">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "¡Copiado!" : "Copiar JSON"}
                </Button>
                <Button onClick={handleDownload} variant="outline" className="gap-2">
                  <FileJson className="h-4 w-4" />
                  Descargar archivo
                </Button>
              </div>
            </div>
          </TabsContent>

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
                  Cómo usar este archivo
                </h4>
                <ol className="list-decimal list-inside space-y-2 text-blue-700">
                  <li>Descarga el archivo JSON con todas las propiedades</li>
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
                  <li>Publica cada propiedad manualmente usando los datos del JSON</li>
                  <li>O usa la API de ML si tienes acceso de desarrollador</li>
                </ol>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">
                  Estructura del archivo
                </h4>
                <div className="space-y-2 text-yellow-700">
                  <p>El archivo JSON contiene:</p>
                  <ul className="list-disc list-inside ml-4">
                    <li><strong>export_date:</strong> Fecha de exportación</li>
                    <li><strong>total_properties:</strong> Número total de propiedades</li>
                    <li><strong>items:</strong> Array con cada propiedad en formato ML</li>
                  </ul>
                  <p className="mt-2">
                    Cada propiedad incluye: título, categoría, precio, ubicación, 
                    imágenes, atributos y datos de contacto.
                  </p>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-2">
                  Integración con API de ML
                </h4>
                <p className="text-green-700 mb-2">
                  Si tienes acceso a la API de Mercado Libre, puedes usar este JSON
                  para publicar automáticamente. Cada objeto en el array "items" 
                  está listo para ser enviado al endpoint:
                </p>
                <code className="block bg-green-100 p-2 rounded text-xs">
                  POST https://api.mercadolibre.com/items
                </code>
              </div>

              <div className="flex justify-center pt-4 gap-2">
                <Button onClick={handleDownload} className="gap-2 bg-yellow-400 hover:bg-yellow-500 text-black">
                  <FileJson className="h-4 w-4" />
                  Descargar JSON
                </Button>
                <Button asChild variant="outline" className="gap-2">
                  <a
                    href="https://www.mercadolibre.com.uy/publicar"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Ir a Mercado Libre
                  </a>
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            Cerrar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
