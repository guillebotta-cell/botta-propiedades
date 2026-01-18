import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bell,
  MessageCircle,
  TrendingDown,
  TrendingUp,
  Heart,
  ExternalLink,
  Settings,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
} from "lucide-react";

export default function PriceAlerts() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const utils = trpc.useUtils();

  // Form state
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [priceChangeType, setPriceChangeType] = useState<"decrease" | "increase" | "both">("decrease");
  const [minChangePercentage, setMinChangePercentage] = useState(5);
  const [frequency, setFrequency] = useState<"immediate" | "daily">("immediate");

  // Queries
  const { data: preferences, isLoading: prefsLoading } = trpc.notifications.getPreferences.useQuery(
    undefined,
    { enabled: !!user }
  );

  const { data: priceAlerts, isLoading: alertsLoading } = trpc.notifications.getPriceAlerts.useQuery(
    undefined,
    { enabled: !!user }
  );

  // Mutations
  const updatePreferences = trpc.notifications.updatePreferences.useMutation({
    onSuccess: () => {
      toast.success("Preferencias actualizadas");
      utils.notifications.getPreferences.invalidate();
    },
    onError: (error) => {
      toast.error("Error al actualizar preferencias: " + error.message);
    },
  });

  const updateWhatsAppPhone = trpc.notifications.updateWhatsAppPhone.useMutation({
    onSuccess: () => {
      toast.success("Número de WhatsApp actualizado");
      utils.notifications.getPreferences.invalidate();
    },
    onError: (error) => {
      toast.error("Error al actualizar número: " + error.message);
    },
  });

  const markAlertClicked = trpc.notifications.markPriceAlertClicked.useMutation({
    onSuccess: () => {
      utils.notifications.getPriceAlerts.invalidate();
    },
  });

  // Load preferences
  useEffect(() => {
    if (preferences) {
      setWhatsappPhone(preferences.whatsappPhone || "");
      setWhatsappEnabled(preferences.whatsappNotifications || false);
      setEmailEnabled(preferences.emailNotifications || false);
      setPriceChangeType(preferences.priceChangeType as "decrease" | "increase" | "both");
      setMinChangePercentage(Number(preferences.minChangePercentage) || 5);
      setFrequency(preferences.frequency as "immediate" | "daily");
    }
  }, [preferences]);

  // Redirect if not logged in
  if (!authLoading && !user) {
    return (
      <div className="container py-12">
        <Card className="max-w-lg mx-auto">
          <CardHeader className="text-center">
            <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <CardTitle>Inicia sesión para configurar alertas</CardTitle>
            <CardDescription>
              Recibe notificaciones cuando bajen los precios de tus propiedades favoritas
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild>
              <a href={getLoginUrl()}>Iniciar sesión</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSavePreferences = () => {
    updatePreferences.mutate({
      priceChangeType,
      minChangePercentage: minChangePercentage.toString(),
      frequency,
      emailNotifications: emailEnabled,
      whatsappNotifications: whatsappEnabled,
    });
  };

  const handleSaveWhatsApp = () => {
    updateWhatsAppPhone.mutate({ phone: whatsappPhone || null });
  };

  const handleAlertClick = (alertId: number, whatsappLink: string) => {
    markAlertClicked.mutate({ notificationId: alertId });
    window.open(whatsappLink, "_blank");
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (authLoading || prefsLoading) {
    return (
      <div className="container py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Alertas de Precio</h1>
          <p className="text-muted-foreground">
            Configura notificaciones para tus propiedades favoritas
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* WhatsApp Configuration */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <MessageCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Notificaciones por WhatsApp</CardTitle>
                  <CardDescription>
                    Recibe alertas directamente en tu WhatsApp
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Activar notificaciones WhatsApp</Label>
                  <p className="text-sm text-muted-foreground">
                    Te enviaremos un mensaje cuando baje el precio
                  </p>
                </div>
                <Switch
                  checked={whatsappEnabled}
                  onCheckedChange={setWhatsappEnabled}
                />
              </div>

              {whatsappEnabled && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp">Número de WhatsApp</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="whatsapp"
                          placeholder="+598 99 123 456"
                          value={whatsappPhone}
                          onChange={(e) => setWhatsappPhone(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      <Button
                        onClick={handleSaveWhatsApp}
                        disabled={updateWhatsAppPhone.isPending}
                      >
                        {updateWhatsAppPhone.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          "Guardar"
                        )}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Incluye el código de país (ej: +598 para Uruguay)
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Email Configuration */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Mail className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Notificaciones por Email</CardTitle>
                  <CardDescription>
                    Recibe alertas en tu correo electrónico
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Activar notificaciones por Email</Label>
                  <p className="text-sm text-muted-foreground">
                    Te enviaremos un correo cuando cambie el precio de tus favoritos
                  </p>
                </div>
                <Switch
                  checked={emailEnabled}
                  onCheckedChange={setEmailEnabled}
                />
              </div>

              {emailEnabled && (
                <>
                  <Separator />
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span>
                        Las alertas se enviarán a: <strong>{user?.email}</strong>
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Recibirás un email con diseño profesional incluyendo la imagen de la propiedad,
                      el cambio de precio y un enlace directo para ver los detalles.
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Alert Preferences */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Settings className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Preferencias de Alertas</CardTitle>
                  <CardDescription>
                    Personaliza cuándo y cómo recibir notificaciones
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Type of price change */}
              <div className="space-y-2">
                <Label>Tipo de cambio de precio</Label>
                <Select value={priceChangeType} onValueChange={(v) => setPriceChangeType(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="decrease">
                      <div className="flex items-center gap-2">
                        <TrendingDown className="h-4 w-4 text-green-600" />
                        Solo bajadas de precio
                      </div>
                    </SelectItem>
                    <SelectItem value="increase">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-red-600" />
                        Solo subidas de precio
                      </div>
                    </SelectItem>
                    <SelectItem value="both">
                      <div className="flex items-center gap-2">
                        <Bell className="h-4 w-4 text-blue-600" />
                        Cualquier cambio
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Minimum change percentage */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Cambio mínimo para notificar</Label>
                  <Badge variant="secondary">{minChangePercentage}%</Badge>
                </div>
                <Slider
                  value={[minChangePercentage]}
                  onValueChange={(v) => setMinChangePercentage(v[0])}
                  min={1}
                  max={30}
                  step={1}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Solo recibirás alertas cuando el precio cambie al menos un {minChangePercentage}%
                </p>
              </div>

              {/* Frequency */}
              <div className="space-y-2">
                <Label>Frecuencia de notificaciones</Label>
                <Select value={frequency} onValueChange={(v) => setFrequency(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Inmediata (cuando ocurra)</SelectItem>
                    <SelectItem value="daily">Resumen diario</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleSavePreferences}
                disabled={updatePreferences.isPending}
                className="w-full"
              >
                {updatePreferences.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                )}
                Guardar preferencias
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Alerts */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-green-600" />
                Alertas Recientes
              </CardTitle>
              <CardDescription>
                Bajadas de precio en tus favoritos
              </CardDescription>
            </CardHeader>
            <CardContent>
              {alertsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : priceAlerts && priceAlerts.length > 0 ? (
                <div className="space-y-4">
                  {priceAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="p-4 border rounded-lg space-y-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-medium text-sm line-clamp-2">
                          {alert.propertyTitle}
                        </h4>
                        <Badge variant="secondary" className="shrink-0 text-green-600">
                          {alert.changePercentage.toFixed(1)}%
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground line-through">
                          {formatPrice(alert.oldPrice)}
                        </span>
                        <span className="text-green-600 font-semibold">
                          {formatPrice(alert.newPrice)}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => navigate(`/properties/${alert.propertyId}`)}
                        >
                          Ver propiedad
                        </Button>
                        {alert.whatsappLink && (
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleAlertClick(alert.id, alert.whatsappLink)}
                          >
                            <MessageCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Bell className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No hay alertas recientes</p>
                  <p className="text-xs mt-1">
                    Agrega propiedades a favoritos para recibir alertas
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tips */}
          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Consejos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p className="flex items-start gap-2">
                <Heart className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
                Guarda propiedades como favoritas para recibir alertas de precio
              </p>
              <p className="flex items-start gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                Verifica que tu número de WhatsApp sea correcto
              </p>
              <p className="flex items-start gap-2">
                <TrendingDown className="h-4 w-4 shrink-0 mt-0.5 text-blue-500" />
                Ajusta el porcentaje mínimo según tus preferencias
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
