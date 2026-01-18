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
import { Copy, Download, FileSpreadsheet, FileCode, ExternalLink, Check, Home } from "lucide-react";

interface PropertyData {
  id: number;
  title: string;
  description: string;
  price: number;
  currency: string;
  operationType: string;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  landArea?: number;
  address: string;
  city: string;
  neighborhood?: string;
  department?: string;
  latitude?: number;
  longitude?: number;
  images: string[];
  videoUrl?: string;
  features?: string[];
  yearBuilt?: number;
  garage?: number;
  hasPool?: boolean;
}

interface ExportToInfoCasasProps {
  property: PropertyData;
}

// Función para escapar caracteres XML
function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Función para escapar CSV
function escapeCsv(text: string): string {
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

// Mapear tipo de propiedad al formato estándar
function mapPropertyType(type: string): string {
  const typeMap: Record<string, string> = {
    house: "Casa",
    apartment: "Apartamento",
    land: "Terreno",
    farm: "Chacra",
    commercial: "Local Comercial",
    office: "Oficina",
  };
  return typeMap[type] || type;
}

// Mapear tipo de operación
function mapOperationType(type: string): string {
  const opMap: Record<string, string> = {
    sale: "sale",
    rent: "month",
    temporary_rent: "month",
  };
  return opMap[type] || "sale";
}

// Generar XML en formato estándar para portales inmobiliarios
function generateXML(property: PropertyData): string {
  const now = new Date().toISOString().replace("T", " ").substring(0, 19);
  const priceFreq = mapOperationType(property.operationType);
  const propertyTypeText = mapPropertyType(property.propertyType);
  
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<root>
  <property>
    <id>${property.id}</id>
    <date>${now}</date>
    <ref>BP-${property.id}</ref>
    <price>${property.price}</price>
    <currency>${property.currency || "USD"}</currency>
    <price_freq>${priceFreq}</price_freq>
    <type>${escapeXml(propertyTypeText)}</type>
    <country>Uruguay</country>
    <province>${escapeXml(property.department || property.city)}</province>
    <city>${escapeXml(property.city)}</city>`;

  if (property.neighborhood) {
    xml += `
    <location_detail>${escapeXml(property.neighborhood)}</location_detail>`;
  }

  xml += `
    <beds>${property.bedrooms || 0}</beds>
    <baths>${property.bathrooms || 0}</baths>
    <built>${property.area || 0}</built>`;

  if (property.landArea) {
    xml += `
    <plot>${property.landArea}</plot>`;
  }

  xml += `
    <pool>${property.hasPool ? 1 : 0}</pool>`;

  if (property.garage) {
    xml += `
    <garage>${property.garage}</garage>`;
  }

  xml += `
    <desc>
      <es>${escapeXml(property.description)}</es>
    </desc>`;

  // Features/Amenidades
  if (property.features && property.features.length > 0) {
    xml += `
    <features>`;
    property.features.forEach((feature) => {
      xml += `
      <feature>${escapeXml(feature)}</feature>`;
    });
    xml += `
    </features>`;
  }

  // Imágenes
  if (property.images && property.images.length > 0) {
    xml += `
    <images>`;
    property.images.forEach((img, index) => {
      xml += `
      <image id="${index + 1}">
        <url>${escapeXml(img)}</url>
      </image>`;
    });
    xml += `
    </images>`;
  }

  // Video
  if (property.videoUrl) {
    xml += `
    <video_url>${escapeXml(property.videoUrl)}</video_url>`;
  }

  // Ubicación
  if (property.latitude && property.longitude) {
    xml += `
    <location>
      <latitude>${property.latitude}</latitude>
      <longitude>${property.longitude}</longitude>
    </location>`;
  }

  // URL y contacto
  xml += `
    <url>https://bottapropiedades.com/properties/${property.id}</url>
    <whatsapp_number>+59897300128</whatsapp_number>
  </property>
</root>`;

  return xml;
}

// Generar CSV para importación
function generateCSV(property: PropertyData): string {
  const headers = [
    "ID",
    "Referencia",
    "Título",
    "Descripción",
    "Tipo",
    "Operación",
    "Precio",
    "Moneda",
    "Dormitorios",
    "Baños",
    "Superficie (m²)",
    "Terreno (m²)",
    "Dirección",
    "Barrio",
    "Ciudad",
    "Departamento",
    "País",
    "Latitud",
    "Longitud",
    "Garage",
    "Piscina",
    "Año Construcción",
    "Imagen Principal",
    "Imágenes Adicionales",
    "Video",
    "URL",
    "WhatsApp",
  ];

  const values = [
    property.id.toString(),
    `BP-${property.id}`,
    escapeCsv(property.title),
    escapeCsv(property.description.substring(0, 500)),
    mapPropertyType(property.propertyType),
    property.operationType === "sale" ? "Venta" : "Alquiler",
    property.price.toString(),
    property.currency || "USD",
    (property.bedrooms || 0).toString(),
    (property.bathrooms || 0).toString(),
    (property.area || 0).toString(),
    (property.landArea || 0).toString(),
    escapeCsv(property.address || ""),
    escapeCsv(property.neighborhood || ""),
    escapeCsv(property.city),
    escapeCsv(property.department || property.city),
    "Uruguay",
    (property.latitude || "").toString(),
    (property.longitude || "").toString(),
    (property.garage || 0).toString(),
    property.hasPool ? "Sí" : "No",
    (property.yearBuilt || "").toString(),
    property.images?.[0] || "",
    property.images?.slice(1).join(";") || "",
    property.videoUrl || "",
    `https://bottapropiedades.com/properties/${property.id}`,
    "+59897300128",
  ];

  return headers.join(",") + "\n" + values.join(",");
}

export function ExportToInfoCasas({ property }: ExportToInfoCasasProps) {
  const [open, setOpen] = useState(false);
  const [copiedXml, setCopiedXml] = useState(false);
  const [copiedCsv, setCopiedCsv] = useState(false);

  const xmlContent = generateXML(property);
  const csvContent = generateCSV(property);

  const handleCopyXml = async () => {
    try {
      await navigator.clipboard.writeText(xmlContent);
      setCopiedXml(true);
      toast.success("XML copiado al portapapeles");
      setTimeout(() => setCopiedXml(false), 2000);
    } catch {
      toast.error("Error al copiar");
    }
  };

  const handleCopyCsv = async () => {
    try {
      await navigator.clipboard.writeText(csvContent);
      setCopiedCsv(true);
      toast.success("CSV copiado al portapapeles");
      setTimeout(() => setCopiedCsv(false), 2000);
    } catch {
      toast.error("Error al copiar");
    }
  };

  const handleDownloadXml = () => {
    const blob = new Blob([xmlContent], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `propiedad-${property.id}-infocasas.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Archivo XML descargado");
  };

  const handleDownloadCsv = () => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `propiedad-${property.id}-infocasas.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Archivo CSV descargado");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Home className="h-4 w-4" />
          InfoCasas
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Home className="h-5 w-5 text-orange-500" />
            Exportar a InfoCasas
          </DialogTitle>
          <DialogDescription>
            Genera archivos XML o CSV compatibles con InfoCasas y otros portales inmobiliarios de Uruguay
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="xml" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="xml" className="gap-2">
              <FileCode className="h-4 w-4" />
              XML
            </TabsTrigger>
            <TabsTrigger value="csv" className="gap-2">
              <FileSpreadsheet className="h-4 w-4" />
              CSV
            </TabsTrigger>
            <TabsTrigger value="instructions">Instrucciones</TabsTrigger>
          </TabsList>

          <TabsContent value="xml" className="flex-1 overflow-hidden flex flex-col mt-4">
            <div className="flex gap-2 mb-3">
              <Button onClick={handleCopyXml} variant="outline" size="sm" className="gap-2">
                {copiedXml ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedXml ? "Copiado" : "Copiar XML"}
              </Button>
              <Button onClick={handleDownloadXml} variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Descargar XML
              </Button>
            </div>
            <div className="flex-1 overflow-auto bg-muted rounded-lg p-4">
              <pre className="text-xs whitespace-pre-wrap font-mono">{xmlContent}</pre>
            </div>
          </TabsContent>

          <TabsContent value="csv" className="flex-1 overflow-hidden flex flex-col mt-4">
            <div className="flex gap-2 mb-3">
              <Button onClick={handleCopyCsv} variant="outline" size="sm" className="gap-2">
                {copiedCsv ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedCsv ? "Copiado" : "Copiar CSV"}
              </Button>
              <Button onClick={handleDownloadCsv} variant="outline" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Descargar CSV
              </Button>
            </div>
            <div className="flex-1 overflow-auto bg-muted rounded-lg p-4">
              <pre className="text-xs whitespace-pre-wrap font-mono">{csvContent}</pre>
            </div>
          </TabsContent>

          <TabsContent value="instructions" className="flex-1 overflow-auto mt-4">
            <div className="space-y-4">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h4 className="font-semibold text-orange-800 mb-2">Datos de la propiedad</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Referencia:</span>{" "}
                    <Badge variant="outline">BP-{property.id}</Badge>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Tipo:</span>{" "}
                    {mapPropertyType(property.propertyType)}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Precio:</span>{" "}
                    {property.currency} {property.price.toLocaleString()}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Ubicación:</span>{" "}
                    {property.city}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Dormitorios:</span>{" "}
                    {property.bedrooms || 0}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Baños:</span>{" "}
                    {property.bathrooms || 0}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Superficie:</span>{" "}
                    {property.area || 0} m²
                  </div>
                  <div>
                    <span className="text-muted-foreground">Imágenes:</span>{" "}
                    {property.images?.length || 0}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold">Cómo publicar en InfoCasas:</h4>
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                  <li>
                    Ingresa a{" "}
                    <a
                      href="https://www.infocasas.com.uy/inmobiliarias"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-600 hover:underline inline-flex items-center gap-1"
                    >
                      InfoCasas para Inmobiliarias
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                  <li>Accede a tu cuenta de inmobiliaria o regístrate</li>
                  <li>Ve a la sección "Publicar propiedad" o "Importar propiedades"</li>
                  <li>
                    <strong>Opción XML:</strong> Si InfoCasas acepta feed XML, proporciona la URL de tu feed o sube el archivo XML
                  </li>
                  <li>
                    <strong>Opción CSV:</strong> Si prefieres importar manualmente, usa el archivo CSV y mapea los campos
                  </li>
                  <li>
                    <strong>Opción Manual:</strong> Copia los datos del resumen y completa el formulario de publicación
                  </li>
                </ol>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">Otros portales compatibles</h4>
                <p className="text-sm text-blue-700 mb-2">
                  El formato XML generado es compatible con múltiples portales inmobiliarios:
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">InfoCasas</Badge>
                  <Badge variant="secondary">Gallito.com</Badge>
                  <Badge variant="secondary">Properati</Badge>
                  <Badge variant="secondary">Inmuebles24</Badge>
                  <Badge variant="secondary">Kyero</Badge>
                </div>
              </div>

              <Button
                className="w-full gap-2 bg-orange-500 hover:bg-orange-600"
                onClick={() => window.open("https://www.infocasas.com.uy/inmobiliarias", "_blank")}
              >
                <ExternalLink className="h-4 w-4" />
                Ir a InfoCasas
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// Componente para exportación masiva a InfoCasas
interface BulkExportToInfoCasasProps {
  properties: PropertyData[];
  onClearSelection?: () => void;
}

export function BulkExportToInfoCasas({ properties, onClearSelection }: BulkExportToInfoCasasProps) {
  const [open, setOpen] = useState(false);

  // Generar XML con múltiples propiedades
  const generateBulkXML = (): string => {
    const now = new Date().toISOString().replace("T", " ").substring(0, 19);
    
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<root>`;

    properties.forEach((property) => {
      const priceFreq = mapOperationType(property.operationType);
      const propertyTypeText = mapPropertyType(property.propertyType);

      xml += `
  <property>
    <id>${property.id}</id>
    <date>${now}</date>
    <ref>BP-${property.id}</ref>
    <price>${property.price}</price>
    <currency>${property.currency || "USD"}</currency>
    <price_freq>${priceFreq}</price_freq>
    <type>${escapeXml(propertyTypeText)}</type>
    <country>Uruguay</country>
    <province>${escapeXml(property.department || property.city)}</province>
    <city>${escapeXml(property.city)}</city>
    <beds>${property.bedrooms || 0}</beds>
    <baths>${property.bathrooms || 0}</baths>
    <built>${property.area || 0}</built>
    <pool>${property.hasPool ? 1 : 0}</pool>
    <desc>
      <es>${escapeXml(property.description.substring(0, 1000))}</es>
    </desc>`;

      if (property.images && property.images.length > 0) {
        xml += `
    <images>`;
        property.images.slice(0, 20).forEach((img, index) => {
          xml += `
      <image id="${index + 1}">
        <url>${escapeXml(img)}</url>
      </image>`;
        });
        xml += `
    </images>`;
      }

      if (property.latitude && property.longitude) {
        xml += `
    <location>
      <latitude>${property.latitude}</latitude>
      <longitude>${property.longitude}</longitude>
    </location>`;
      }

      xml += `
    <url>https://bottapropiedades.com/properties/${property.id}</url>
    <whatsapp_number>+59897300128</whatsapp_number>
  </property>`;
    });

    xml += `
</root>`;

    return xml;
  };

  // Generar CSV con múltiples propiedades
  const generateBulkCSV = (): string => {
    const headers = [
      "ID",
      "Referencia",
      "Título",
      "Tipo",
      "Operación",
      "Precio",
      "Moneda",
      "Dormitorios",
      "Baños",
      "Superficie",
      "Ciudad",
      "Departamento",
      "Latitud",
      "Longitud",
      "Imagen Principal",
      "URL",
    ];

    let csv = headers.join(",") + "\n";

    properties.forEach((property) => {
      const values = [
        property.id.toString(),
        `BP-${property.id}`,
        escapeCsv(property.title),
        mapPropertyType(property.propertyType),
        property.operationType === "sale" ? "Venta" : "Alquiler",
        property.price.toString(),
        property.currency || "USD",
        (property.bedrooms || 0).toString(),
        (property.bathrooms || 0).toString(),
        (property.area || 0).toString(),
        escapeCsv(property.city),
        escapeCsv(property.department || property.city),
        (property.latitude || "").toString(),
        (property.longitude || "").toString(),
        property.images?.[0] || "",
        `https://bottapropiedades.com/properties/${property.id}`,
      ];
      csv += values.join(",") + "\n";
    });

    return csv;
  };

  const handleDownloadXml = () => {
    const xml = generateBulkXML();
    const blob = new Blob([xml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `propiedades-infocasas-${properties.length}.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`XML con ${properties.length} propiedades descargado`);
  };

  const handleDownloadCsv = () => {
    const csv = generateBulkCSV();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `propiedades-infocasas-${properties.length}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`CSV con ${properties.length} propiedades descargado`);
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
        <Button variant="outline" className="gap-2">
          <Home className="h-4 w-4" />
          Exportar a InfoCasas ({properties.length})
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Home className="h-5 w-5 text-orange-500" />
            Exportar a InfoCasas
          </DialogTitle>
          <DialogDescription>
            Exportar {properties.length} propiedades seleccionadas
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <p className="text-sm text-orange-800">
              Se exportarán <strong>{properties.length}</strong> propiedades en el formato compatible con InfoCasas y otros portales inmobiliarios de Uruguay.
            </p>
          </div>

          <div className="grid gap-3">
            <Button onClick={handleDownloadXml} className="gap-2 bg-orange-500 hover:bg-orange-600">
              <FileCode className="h-4 w-4" />
              Descargar XML ({properties.length} propiedades)
            </Button>
            <Button onClick={handleDownloadCsv} variant="outline" className="gap-2">
              <FileSpreadsheet className="h-4 w-4" />
              Descargar CSV ({properties.length} propiedades)
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            El XML es compatible con InfoCasas, Gallito, Properati y otros portales
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
