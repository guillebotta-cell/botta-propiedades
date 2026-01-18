import { useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

interface PropertyShareImageProps {
  property: {
    id: number;
    title: string;
    price: number;
    currency: string;
    status: string;
    propertyType: string;
    city: string;
    address: string;
    bedrooms?: number | null;
    bathrooms?: number | null;
    area?: number | null;
    images?: string[] | null;
  };
  onGenerated?: (dataUrl: string) => void;
}

export function PropertyShareImage({ property, onGenerated }: PropertyShareImageProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      venta: "EN VENTA",
      alquiler: "EN ALQUILER",
      alquiler_temporal: "ALQUILER TEMPORAL",
      proyecto: "PROYECTO",
      vendido: "VENDIDO",
      alquilado: "ALQUILADO",
    };
    return labels[status] || status.toUpperCase();
  };

  const getPropertyTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      casa: "Casa",
      apartamento: "Apartamento",
      terreno: "Terreno",
      comercial: "Comercial",
      oficina: "Oficina",
      chacra: "Chacra",
    };
    return types[type] || type;
  };

  const generateImage = useCallback(async () => {
    setIsGenerating(true);
    
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        throw new Error("No se pudo crear el contexto del canvas");
      }

      // Dimensiones optimizadas para redes sociales (1200x630 para Open Graph)
      const width = 1200;
      const height = 630;
      canvas.width = width;
      canvas.height = height;

      // Fondo con gradiente
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#1e3a5f");
      gradient.addColorStop(1, "#0f1f33");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Cargar imagen de la propiedad
      const images = property.images as string[] | null;
      const mainImage = images?.[0];
      
      if (mainImage) {
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject(new Error("Error al cargar imagen"));
            img.src = mainImage;
          });

          // Dibujar imagen con overlay oscuro
          const imgWidth = width * 0.55;
          const imgHeight = height;
          const imgX = 0;
          const imgY = 0;

          // Calcular dimensiones para mantener aspect ratio
          const scale = Math.max(imgWidth / img.width, imgHeight / img.height);
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;
          const offsetX = (imgWidth - scaledWidth) / 2;
          const offsetY = (imgHeight - scaledHeight) / 2;

          ctx.save();
          ctx.beginPath();
          ctx.rect(imgX, imgY, imgWidth, imgHeight);
          ctx.clip();
          ctx.drawImage(img, imgX + offsetX, imgY + offsetY, scaledWidth, scaledHeight);
          ctx.restore();

          // Overlay gradiente sobre la imagen
          const imgOverlay = ctx.createLinearGradient(imgWidth - 100, 0, imgWidth, 0);
          imgOverlay.addColorStop(0, "rgba(30, 58, 95, 0)");
          imgOverlay.addColorStop(1, "rgba(30, 58, 95, 1)");
          ctx.fillStyle = imgOverlay;
          ctx.fillRect(imgX, imgY, imgWidth, imgHeight);
        } catch {
          // Si falla la carga de imagen, continuar sin ella
          console.log("No se pudo cargar la imagen, continuando sin ella");
        }
      }

      // Panel derecho con información
      const infoX = width * 0.5;
      const infoWidth = width * 0.5;
      const padding = 50;

      // Badge de estado
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      const badgeX = infoX + padding;
      const badgeY = 80;
      const badgeWidth = 180;
      const badgeHeight = 36;
      const badgeRadius = 4;
      ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, badgeRadius);
      ctx.fill();

      ctx.fillStyle = "#1e3a5f";
      ctx.font = "bold 16px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(getStatusLabel(property.status), badgeX + badgeWidth / 2, badgeY + 24);

      // Precio
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 56px Arial, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(formatPrice(property.price, property.currency), infoX + padding, 190);

      // Tipo de propiedad
      ctx.fillStyle = "#94a3b8";
      ctx.font = "20px Arial, sans-serif";
      ctx.fillText(getPropertyTypeLabel(property.propertyType), infoX + padding, 230);

      // Título (con wrap)
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px Arial, sans-serif";
      const maxTitleWidth = infoWidth - padding * 2;
      const titleLines = wrapText(ctx, property.title, maxTitleWidth);
      let titleY = 290;
      titleLines.slice(0, 2).forEach((line) => {
        ctx.fillText(line, infoX + padding, titleY);
        titleY += 36;
      });

      // Ubicación
      ctx.fillStyle = "#94a3b8";
      ctx.font = "20px Arial, sans-serif";
      const location = `${property.address}, ${property.city}`;
      const locationLines = wrapText(ctx, location, maxTitleWidth);
      let locationY = titleY + 20;
      locationLines.slice(0, 1).forEach((line) => {
        ctx.fillText(line, infoX + padding, locationY);
        locationY += 28;
      });

      // Características
      const featuresY = 450;
      ctx.fillStyle = "#ffffff";
      ctx.font = "24px Arial, sans-serif";
      
      let featureX = infoX + padding;
      const featureSpacing = 120;

      if (property.bedrooms && property.bedrooms > 0) {
        ctx.fillText(`🛏 ${property.bedrooms}`, featureX, featuresY);
        featureX += featureSpacing;
      }
      if (property.bathrooms && property.bathrooms > 0) {
        ctx.fillText(`🚿 ${property.bathrooms}`, featureX, featuresY);
        featureX += featureSpacing;
      }
      if (property.area && property.area > 0) {
        ctx.fillText(`📐 ${property.area} m²`, featureX, featuresY);
      }

      // Logo/Marca
      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 32px Arial, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("Botta Propiedades", width - padding, height - 50);

      // Línea decorativa
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(width - padding - 250, height - 30);
      ctx.lineTo(width - padding, height - 30);
      ctx.stroke();

      // Generar data URL
      const dataUrl = canvas.toDataURL("image/png", 1.0);
      
      // Descargar imagen
      const link = document.createElement("a");
      link.download = `propiedad-${property.id}-botta.png`;
      link.href = dataUrl;
      link.click();

      toast.success("Imagen generada y descargada correctamente");
      
      if (onGenerated) {
        onGenerated(dataUrl);
      }
    } catch (error) {
      console.error("Error al generar imagen:", error);
      toast.error("Error al generar la imagen");
    } finally {
      setIsGenerating(false);
    }
  }, [property, onGenerated]);

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={generateImage}
      disabled={isGenerating}
      className="w-full justify-start gap-2"
    >
      {isGenerating ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      {isGenerating ? "Generando..." : "Descargar imagen"}
    </Button>
  );
}

// Función auxiliar para wrap de texto
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  
  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}
