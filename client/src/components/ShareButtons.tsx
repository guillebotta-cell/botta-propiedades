import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Share2, Copy, Check, Download, Loader2, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ShareButtonsProps {
  url?: string;
  title: string;
  description?: string;
  variant?: "default" | "compact" | "expanded";
  property?: {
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
}

export function ShareButtons({ url, title, description, property, variant = "default" }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");
  const shareText = description || title;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Enlace copiado al portapapeles");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Error al copiar el enlace");
    }
  };

  const shareToWhatsApp = () => {
    const text = `${title}\n\n${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank"
    );
  };

  const shareToFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      "_blank"
    );
  };

  const shareToTwitter = () => {
    const text = `${title}`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
      "_blank"
    );
  };

  const shareToLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      "_blank"
    );
  };

  const shareToInstagram = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success("Enlace copiado. Abre Instagram y pégalo en tu historia o publicación.");
      window.open("https://www.instagram.com/", "_blank");
    }).catch(() => {
      toast.info("Abre Instagram y comparte el enlace de esta propiedad.");
      window.open("https://www.instagram.com/", "_blank");
    });
  };

  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        // User cancelled or error
      }
    }
  };

  const generateShareImage = async () => {
    if (!property) return;
    
    setIsGeneratingImage(true);
    
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        throw new Error("No se pudo crear el contexto del canvas");
      }

      const width = 1200;
      const height = 630;
      canvas.width = width;
      canvas.height = height;

      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#1e3a5f");
      gradient.addColorStop(1, "#0f1f33");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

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

      const images = property.images as string[] | null;
      const mainImage = images?.[0];
      const imgWidth = width * 0.55;
      const imgHeight = height;
      let imageLoaded = false;
      
      if (mainImage) {
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          
          await new Promise<void>((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error("Timeout")), 5000);
            img.onload = () => {
              clearTimeout(timeout);
              resolve();
            };
            img.onerror = () => {
              clearTimeout(timeout);
              reject(new Error("Error al cargar imagen"));
            };
            img.src = mainImage;
          });

          const scale = Math.max(imgWidth / img.width, imgHeight / img.height);
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;
          const offsetX = (imgWidth - scaledWidth) / 2;
          const offsetY = (imgHeight - scaledHeight) / 2;

          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, imgWidth, imgHeight);
          ctx.clip();
          ctx.drawImage(img, offsetX, offsetY, scaledWidth, scaledHeight);
          ctx.restore();
          imageLoaded = true;

          const imgOverlay = ctx.createLinearGradient(imgWidth - 100, 0, imgWidth, 0);
          imgOverlay.addColorStop(0, "rgba(30, 58, 95, 0)");
          imgOverlay.addColorStop(1, "rgba(30, 58, 95, 1)");
          ctx.fillStyle = imgOverlay;
          ctx.fillRect(0, 0, imgWidth, imgHeight);
        } catch {
          console.log("No se pudo cargar la imagen, usando placeholder");
        }
      }

      if (!imageLoaded) {
        const placeholderGradient = ctx.createLinearGradient(0, 0, imgWidth, imgHeight);
        placeholderGradient.addColorStop(0, "#2d4a6f");
        placeholderGradient.addColorStop(1, "#1a3552");
        ctx.fillStyle = placeholderGradient;
        ctx.fillRect(0, 0, imgWidth, imgHeight);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
        ctx.lineWidth = 2;
        for (let i = 0; i < imgWidth + imgHeight; i += 40) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(0, i);
          ctx.stroke();
        }

        ctx.fillStyle = "rgba(251, 191, 36, 0.3)";
        const iconSize = 120;
        const iconX = imgWidth / 2 - iconSize / 2;
        const iconY = imgHeight / 2 - iconSize / 2;
        
        ctx.beginPath();
        ctx.moveTo(iconX + iconSize / 2, iconY);
        ctx.lineTo(iconX + iconSize, iconY + iconSize * 0.4);
        ctx.lineTo(iconX, iconY + iconSize * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(iconX + iconSize * 0.15, iconY + iconSize * 0.4, iconSize * 0.7, iconSize * 0.55);
        ctx.fillStyle = "#1a3552";
        ctx.fillRect(iconX + iconSize * 0.4, iconY + iconSize * 0.55, iconSize * 0.2, iconSize * 0.4);

        const imgOverlay = ctx.createLinearGradient(imgWidth - 100, 0, imgWidth, 0);
        imgOverlay.addColorStop(0, "rgba(30, 58, 95, 0)");
        imgOverlay.addColorStop(1, "rgba(30, 58, 95, 1)");
        ctx.fillStyle = imgOverlay;
        ctx.fillRect(0, 0, imgWidth, imgHeight);
      }

      const infoX = width * 0.5;
      const padding = 50;

      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      const badgeX = infoX + padding;
      const badgeY = 80;
      const badgeWidth = 180;
      const badgeHeight = 36;
      ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, 4);
      ctx.fill();

      ctx.fillStyle = "#1e3a5f";
      ctx.font = "bold 16px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(getStatusLabel(property.status), badgeX + badgeWidth / 2, badgeY + 24);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 56px Arial, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(formatPrice(property.price, property.currency), infoX + padding, 190);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "20px Arial, sans-serif";
      ctx.fillText(getPropertyTypeLabel(property.propertyType), infoX + padding, 230);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px Arial, sans-serif";
      const titleText = property.title.length > 50 ? property.title.substring(0, 47) + "..." : property.title;
      ctx.fillText(titleText, infoX + padding, 290);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "20px Arial, sans-serif";
      const location = `${property.address}, ${property.city}`;
      const locationText = location.length > 50 ? location.substring(0, 47) + "..." : location;
      ctx.fillText(locationText, infoX + padding, 340);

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

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 32px Arial, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("Botta Propiedades", width - padding, height - 50);

      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(width - padding - 250, height - 30);
      ctx.lineTo(width - padding, height - 30);
      ctx.stroke();

      const dataUrl = canvas.toDataURL("image/png", 1.0);
      const link = document.createElement("a");
      link.download = `propiedad-${property.id}-botta.png`;
      link.href = dataUrl;
      link.click();

      toast.success("Imagen generada y descargada correctamente");
    } catch (error) {
      console.error("Error al generar imagen:", error);
      toast.error("Error al generar la imagen");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // Variante compacta - solo dropdown
  if (variant === "compact") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="h-4 w-4" />
            Compartir
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={handleCopyLink} className="cursor-pointer">
            {copied ? (
              <Check className="h-4 w-4 mr-2 text-green-500" />
            ) : (
              <Copy className="h-4 w-4 mr-2" />
            )}
            Copiar enlace
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareToWhatsApp} className="cursor-pointer">
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
            WhatsApp
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareToFacebook} className="cursor-pointer">
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            Facebook
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareToTwitter} className="cursor-pointer">
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            Twitter / X
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareToLinkedIn} className="cursor-pointer">
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
            LinkedIn
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareToInstagram} className="cursor-pointer">
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
            </svg>
            Instagram
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Variante expandida - botones visibles + más opciones
  if (variant === "expanded") {
    return (
      <TooltipProvider>
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-muted-foreground">Compartir propiedad</p>
          <div className="flex flex-wrap gap-2">
            {/* WhatsApp - Verde */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={shareToWhatsApp}
                  className="h-10 w-10 bg-[#25D366] hover:bg-[#128C7E] text-white border-0"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </Button>
              </TooltipTrigger>
              <TooltipContent>WhatsApp</TooltipContent>
            </Tooltip>

            {/* Facebook - Azul */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={shareToFacebook}
                  className="h-10 w-10 bg-[#1877F2] hover:bg-[#166FE5] text-white border-0"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Facebook</TooltipContent>
            </Tooltip>

            {/* Twitter/X - Negro */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={shareToTwitter}
                  className="h-10 w-10 bg-black hover:bg-gray-800 text-white border-0"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Twitter / X</TooltipContent>
            </Tooltip>

            {/* Instagram - Gradiente */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={shareToInstagram}
                  className="h-10 w-10 text-white border-0"
                  style={{
                    background: "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)"
                  }}
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Instagram</TooltipContent>
            </Tooltip>

            {/* LinkedIn - Azul LinkedIn */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={shareToLinkedIn}
                  className="h-10 w-10 bg-[#0A66C2] hover:bg-[#004182] text-white border-0"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </Button>
              </TooltipTrigger>
              <TooltipContent>LinkedIn</TooltipContent>
            </Tooltip>

            {/* Copiar enlace */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopyLink}
                  className="h-10 w-10"
                >
                  {copied ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : (
                    <Copy className="h-5 w-5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{copied ? "¡Copiado!" : "Copiar enlace"}</TooltipContent>
            </Tooltip>

            {/* Descargar imagen */}
            {property && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={generateShareImage}
                    disabled={isGeneratingImage}
                    className="h-10 w-10"
                  >
                    {isGeneratingImage ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Download className="h-5 w-5" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Descargar imagen para compartir</TooltipContent>
              </Tooltip>
            )}

            {/* Más opciones (compartir nativo) */}
            {typeof navigator !== "undefined" && "share" in navigator && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={shareNative}
                    className="h-10 w-10"
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Más opciones</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
      </TooltipProvider>
    );
  }

  // Variante por defecto - botones principales visibles + dropdown para más
  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        {/* WhatsApp - Verde */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={shareToWhatsApp}
              className="h-9 w-9 bg-[#25D366] hover:bg-[#128C7E] text-white border-0"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
            </Button>
          </TooltipTrigger>
          <TooltipContent>WhatsApp</TooltipContent>
        </Tooltip>

        {/* Facebook - Azul */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={shareToFacebook}
              className="h-9 w-9 bg-[#1877F2] hover:bg-[#166FE5] text-white border-0"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Facebook</TooltipContent>
        </Tooltip>

        {/* Twitter/X - Negro */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={shareToTwitter}
              className="h-9 w-9 bg-black hover:bg-gray-800 text-white border-0"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Twitter / X</TooltipContent>
        </Tooltip>

        {/* Copiar enlace */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopyLink}
              className="h-9 w-9"
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{copied ? "¡Copiado!" : "Copiar enlace"}</TooltipContent>
        </Tooltip>

        {/* Dropdown con más opciones */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="h-9 w-9">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={shareToInstagram} className="cursor-pointer">
              <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
              </svg>
              Instagram
            </DropdownMenuItem>
            <DropdownMenuItem onClick={shareToLinkedIn} className="cursor-pointer">
              <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              LinkedIn
            </DropdownMenuItem>
            {typeof navigator !== "undefined" && "share" in navigator && (
              <DropdownMenuItem onClick={shareNative} className="cursor-pointer">
                <Share2 className="h-4 w-4 mr-2" />
                Más opciones...
              </DropdownMenuItem>
            )}
            {property && (
              <DropdownMenuItem onClick={generateShareImage} className="cursor-pointer" disabled={isGeneratingImage}>
                {isGeneratingImage ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                {isGeneratingImage ? "Generando..." : "Descargar imagen"}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </TooltipProvider>
  );
}
