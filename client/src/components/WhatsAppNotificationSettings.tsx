import { useState, useEffect } from "react";
import { MessageCircle, Phone, Loader2, Check, AlertCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface WhatsAppNotificationSettingsProps {
  initialPhone?: string | null;
  initialEnabled?: boolean;
  onUpdate?: () => void;
}

export function WhatsAppNotificationSettings({
  initialPhone,
  initialEnabled = false,
  onUpdate,
}: WhatsAppNotificationSettingsProps) {
  const [phone, setPhone] = useState(initialPhone || "");
  const [enabled, setEnabled] = useState(initialEnabled);
  const [isEditing, setIsEditing] = useState(!initialPhone);

  const utils = trpc.useUtils();

  const updatePhoneMutation = trpc.notifications.updateWhatsAppPhone.useMutation({
    onSuccess: () => {
      toast.success("Número de WhatsApp actualizado");
      setIsEditing(false);
      utils.notifications.getPreferences.invalidate();
      onUpdate?.();
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const updatePreferencesMutation = trpc.notifications.updatePreferences.useMutation({
    onSuccess: () => {
      toast.success(enabled ? "Notificaciones WhatsApp activadas" : "Notificaciones WhatsApp desactivadas");
      utils.notifications.getPreferences.invalidate();
      onUpdate?.();
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const { data: preferences } = trpc.notifications.getPreferences.useQuery();

  useEffect(() => {
    if (preferences) {
      setPhone(preferences.whatsappPhone || "");
      setEnabled(preferences.whatsappNotifications || false);
      setIsEditing(!preferences.whatsappPhone);
    }
  }, [preferences]);

  const handleSavePhone = () => {
    if (!phone.trim()) {
      toast.error("Por favor ingresa un número de teléfono");
      return;
    }
    updatePhoneMutation.mutate({ phone: phone.trim() });
  };

  const handleToggleEnabled = async (newEnabled: boolean) => {
    if (newEnabled && !phone) {
      toast.error("Primero debes configurar tu número de WhatsApp");
      return;
    }

    setEnabled(newEnabled);

    if (preferences) {
      updatePreferencesMutation.mutate({
        priceChangeType: preferences.priceChangeType as "decrease" | "increase" | "both",
        minChangePercentage: preferences.minChangePercentage?.toString() || "5.00",
        frequency: preferences.frequency as "immediate" | "daily",
        emailNotifications: preferences.emailNotifications || false,
        whatsappNotifications: newEnabled,
      });
    }
  };

  const formatPhoneDisplay = (phoneNumber: string) => {
    if (!phoneNumber) return "";
    // Simple formatting for display
    return phoneNumber.replace(/(\d{3})(\d{2})(\d{3})(\d{3})/, "+$1 $2 $3 $4");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-green-500" />
          Notificaciones por WhatsApp
        </CardTitle>
        <CardDescription>
          Recibe alertas de cambios de precio directamente en tu WhatsApp
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Phone number configuration */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Número de WhatsApp</Label>
          
          {isEditing ? (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="tel"
                  placeholder="+598 99 123 456"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                onClick={handleSavePhone}
                disabled={updatePhoneMutation.isPending}
                size="sm"
              >
                {updatePhoneMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{formatPhoneDisplay(phone)}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                Cambiar
              </Button>
            </div>
          )}
          
          <p className="text-xs text-muted-foreground">
            Incluye el código de país (ej: +598 para Uruguay)
          </p>
        </div>

        {/* Enable/disable toggle */}
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${enabled ? "bg-green-500/10" : "bg-muted"}`}>
              <MessageCircle className={`h-5 w-5 ${enabled ? "text-green-500" : "text-muted-foreground"}`} />
            </div>
            <div>
              <p className="font-medium">Activar notificaciones</p>
              <p className="text-xs text-muted-foreground">
                {enabled
                  ? "Recibirás alertas cuando cambien los precios"
                  : "Activa para recibir alertas en WhatsApp"}
              </p>
            </div>
          </div>
          <Switch
            checked={enabled}
            onCheckedChange={handleToggleEnabled}
            disabled={updatePreferencesMutation.isPending || !phone}
          />
        </div>

        {/* Info alert */}
        {enabled && phone && (
          <Alert className="bg-green-500/10 border-green-500/20">
            <MessageCircle className="h-4 w-4 text-green-500" />
            <AlertDescription className="text-green-700 dark:text-green-300">
              Cuando una propiedad favorita cambie de precio, recibirás un enlace para abrir WhatsApp con el mensaje pre-escrito.
            </AlertDescription>
          </Alert>
        )}

        {!phone && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Configura tu número de WhatsApp para recibir notificaciones de cambios de precio.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
