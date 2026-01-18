import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface WhatsAppButtonProps {
  propertyId: number;
  agentId: number;
  phoneNumber: string;
  propertyTitle?: string;
  propertyPrice?: number;
  propertyLocation?: string;
  propertyStatus?: string;
  className?: string;
  variant?: "icon" | "button" | "full";
}

// Helper function to format price
function formatPrice(price: number, status?: string): string {
  const formatted = new Intl.NumberFormat("es-UY", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
  
  // Add /mes for rental properties
  if (status === "alquiler" || status === "alquiler_temporal") {
    return `${formatted}/mes`;
  }
  return formatted;
}

export function WhatsAppButton({
  propertyId,
  agentId,
  phoneNumber,
  propertyTitle,
  propertyPrice,
  propertyLocation,
  propertyStatus,
  className,
  variant = "icon",
}: WhatsAppButtonProps) {
  const recordClickMutation = trpc.whatsapp.recordClick.useMutation();

  const handleClick = () => {
    // Record the click for analytics
    recordClickMutation.mutate({
      propertyId,
      agentId,
      userAgent: navigator.userAgent,
      referer: document.referrer,
      clickSource: "property_card",
    });

    // Format phone number (remove any non-digit characters)
    const formattedPhone = phoneNumber.replace(/\D/g, "");

    // Build detailed WhatsApp message
    let message = "Hola! ";
    
    if (propertyTitle) {
      message += `Me interesa la propiedad: *${propertyTitle}*`;
      
      // Add price if available
      if (propertyPrice && propertyPrice > 0) {
        message += `\n💰 Precio: ${formatPrice(propertyPrice, propertyStatus)}`;
      }
      
      // Add location if available
      if (propertyLocation) {
        message += `\n📍 Ubicación: ${propertyLocation}`;
      }
      
      message += "\n\n¿Podrían darme más información sobre esta propiedad?";
    } else {
      message += "Me interesa una de sus propiedades. ¿Podrían darme más información?";
    }

    // Open WhatsApp
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  if (variant === "full") {
    return (
      <Button
        onClick={handleClick}
        className={cn("whatsapp-btn gap-2 w-full", className)}
      >
        <MessageCircle className="h-5 w-5" />
        Contactar por WhatsApp
      </Button>
    );
  }

  if (variant === "button") {
    return (
      <Button
        onClick={handleClick}
        className={cn("whatsapp-btn gap-2", className)}
      >
        <MessageCircle className="h-4 w-4" />
        WhatsApp
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleClick}
      className={cn("whatsapp-btn", className)}
    >
      <MessageCircle className="h-4 w-4" />
    </Button>
  );
}
