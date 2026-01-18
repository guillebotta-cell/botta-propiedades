import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Bell, Loader2, Save, TrendingDown, TrendingUp, Mail, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { PushNotificationToggle } from "@/components/PushNotificationToggle";
import { WhatsAppNotificationSettings } from "@/components/WhatsAppNotificationSettings";

export default function NotificationPreferences() {
  const [preferences, setPreferences] = useState({
    priceChangeType: "both" as "decrease" | "increase" | "both",
    minChangePercentage: "5.00",
    frequency: "immediate" as "immediate" | "daily",
    emailNotifications: false,
  });

  const { data: savedPreferences, isLoading } =
    trpc.notifications.getPreferences.useQuery();

  const updateMutation = trpc.notifications.updatePreferences.useMutation({
    onSuccess: () => {
      toast.success("Preferencias guardadas correctamente");
    },
    onError: () => {
      toast.error("Error al guardar las preferencias");
    },
  });

  useEffect(() => {
    if (savedPreferences) {
      setPreferences({
        priceChangeType: savedPreferences.priceChangeType as "decrease" | "increase" | "both",
        minChangePercentage: savedPreferences.minChangePercentage?.toString() || "5.00",
        frequency: savedPreferences.frequency as "immediate" | "daily",
        emailNotifications: savedPreferences.emailNotifications || false,
      });
    }
  }, [savedPreferences]);

  const handleSave = () => {
    updateMutation.mutate(preferences);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-8">
        <div className="container max-w-2xl">
          {/* Page header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Bell className="h-8 w-8 text-primary" />
              Preferencias de Notificaciones
            </h1>
            <p className="text-muted-foreground mt-2">
              Configura cómo y cuándo quieres recibir alertas sobre cambios de
              precio en tus propiedades favoritas
            </p>
          </div>

          <div className="space-y-6">
            {/* Price change type */}
            <Card>
              <CardHeader>
                <CardTitle>Tipo de cambio de precio</CardTitle>
                <CardDescription>
                  Elige qué tipo de cambios de precio te interesan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={preferences.priceChangeType}
                  onValueChange={(value) =>
                    setPreferences((prev) => ({
                      ...prev,
                      priceChangeType: value as "decrease" | "increase" | "both",
                    }))
                  }
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="decrease" id="decrease" />
                    <Label
                      htmlFor="decrease"
                      className="flex items-center gap-2 cursor-pointer flex-1"
                    >
                      <TrendingDown className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="font-medium">Solo bajadas de precio</p>
                        <p className="text-sm text-muted-foreground">
                          Recibe alertas cuando el precio baje
                        </p>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="increase" id="increase" />
                    <Label
                      htmlFor="increase"
                      className="flex items-center gap-2 cursor-pointer flex-1"
                    >
                      <TrendingUp className="h-5 w-5 text-red-500" />
                      <div>
                        <p className="font-medium">Solo subidas de precio</p>
                        <p className="text-sm text-muted-foreground">
                          Recibe alertas cuando el precio suba
                        </p>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="both" id="both" />
                    <Label
                      htmlFor="both"
                      className="flex items-center gap-2 cursor-pointer flex-1"
                    >
                      <Bell className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Todos los cambios</p>
                        <p className="text-sm text-muted-foreground">
                          Recibe alertas para cualquier cambio de precio
                        </p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Minimum change percentage */}
            <Card>
              <CardHeader>
                <CardTitle>Cambio mínimo</CardTitle>
                <CardDescription>
                  Solo recibir notificaciones cuando el cambio sea mayor a este
                  porcentaje
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">
                    {parseFloat(preferences.minChangePercentage).toFixed(0)}%
                  </span>
                </div>
                <Slider
                  value={[parseFloat(preferences.minChangePercentage)]}
                  onValueChange={([value]) =>
                    setPreferences((prev) => ({
                      ...prev,
                      minChangePercentage: value.toFixed(2),
                    }))
                  }
                  min={1}
                  max={50}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1%</span>
                  <span>50%</span>
                </div>
              </CardContent>
            </Card>

            {/* Frequency */}
            <Card>
              <CardHeader>
                <CardTitle>Frecuencia de notificaciones</CardTitle>
                <CardDescription>
                  Elige cuándo quieres recibir las notificaciones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={preferences.frequency}
                  onValueChange={(value) =>
                    setPreferences((prev) => ({
                      ...prev,
                      frequency: value as "immediate" | "daily",
                    }))
                  }
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="immediate" id="immediate" />
                    <Label htmlFor="immediate" className="cursor-pointer flex-1">
                      <p className="font-medium">Inmediato</p>
                      <p className="text-sm text-muted-foreground">
                        Recibe notificaciones en cuanto detectemos un cambio
                      </p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="daily" id="daily" />
                    <Label htmlFor="daily" className="cursor-pointer flex-1">
                      <p className="font-medium">Resumen diario</p>
                      <p className="text-sm text-muted-foreground">
                        Recibe un resumen de todos los cambios una vez al día
                      </p>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Push notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Notificaciones push del navegador
                </CardTitle>
                <CardDescription>
                  Recibe alertas en tu dispositivo incluso cuando no estés navegando
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PushNotificationToggle showTestButton={true} />
              </CardContent>
            </Card>

            {/* Email notifications */}
            <Card>
              <CardHeader>
                <CardTitle>Notificaciones por email</CardTitle>
                <CardDescription>
                  Recibe también las alertas en tu correo electrónico
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Activar emails</p>
                      <p className="text-sm text-muted-foreground">
                        Además de las notificaciones en la app
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={preferences.emailNotifications}
                    onCheckedChange={(checked) =>
                      setPreferences((prev) => ({
                        ...prev,
                        emailNotifications: checked,
                      }))
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* WhatsApp notifications */}
            <WhatsAppNotificationSettings />

            {/* Save button */}
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="w-full"
              size="lg"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Guardar preferencias
                </>
              )}
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 mt-auto">
        <div className="container">
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} Botta Propiedades. Todos los derechos
            reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
