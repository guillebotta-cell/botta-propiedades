import { Bell, BellOff, BellRing, Loader2, AlertCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { usePushNotifications } from "@/hooks/usePushNotifications";

interface PushNotificationToggleProps {
  showTestButton?: boolean;
  compact?: boolean;
}

export function PushNotificationToggle({ 
  showTestButton = true,
  compact = false 
}: PushNotificationToggleProps) {
  const {
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    error,
    subscribe,
    unsubscribe,
    sendTestNotification,
    isSendingTest,
  } = usePushNotifications();

  const handleToggle = async () => {
    if (isSubscribed) {
      const success = await unsubscribe();
      if (success) {
        toast.success("Notificaciones push desactivadas");
      }
    } else {
      const success = await subscribe();
      if (success) {
        toast.success("¡Notificaciones push activadas!");
      }
    }
  };

  const handleSendTest = async () => {
    const success = await sendTestNotification();
    if (success) {
      toast.success("Notificación de prueba enviada");
    }
  };

  // Not supported
  if (!isSupported) {
    return (
      <Alert variant="destructive" className="bg-destructive/10">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Tu navegador no soporta notificaciones push
        </AlertDescription>
      </Alert>
    );
  }

  // Permission denied
  if (permission === "denied") {
    return (
      <Alert variant="destructive" className="bg-destructive/10">
        <BellOff className="h-4 w-4" />
        <AlertDescription>
          Las notificaciones están bloqueadas. Por favor, habilítalas en la configuración de tu navegador.
        </AlertDescription>
      </Alert>
    );
  }

  // Compact mode - just a switch
  if (compact) {
    return (
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isSubscribed ? (
            <BellRing className="h-4 w-4 text-primary" />
          ) : (
            <Bell className="h-4 w-4 text-muted-foreground" />
          )}
          <Label htmlFor="push-toggle" className="text-sm font-medium">
            Notificaciones push
          </Label>
        </div>
        <Switch
          id="push-toggle"
          checked={isSubscribed}
          onCheckedChange={handleToggle}
          disabled={isLoading}
        />
      </div>
    );
  }

  // Full mode
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${isSubscribed ? "bg-primary/10" : "bg-muted"}`}>
            {isSubscribed ? (
              <BellRing className="h-5 w-5 text-primary" />
            ) : (
              <Bell className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
          <div>
            <Label htmlFor="push-toggle-full" className="text-sm font-medium">
              Notificaciones push del navegador
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isSubscribed
                ? "Recibirás alertas incluso cuando no estés en la página"
                : "Activa para recibir alertas de cambios de precio"}
            </p>
          </div>
        </div>
        <Switch
          id="push-toggle-full"
          checked={isSubscribed}
          onCheckedChange={handleToggle}
          disabled={isLoading}
        />
      </div>

      {error && (
        <Alert variant="destructive" className="bg-destructive/10">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isSubscribed && showTestButton && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleSendTest}
          disabled={isSendingTest}
          className="w-full"
        >
          {isSendingTest ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Enviando...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              Enviar notificación de prueba
            </>
          )}
        </Button>
      )}

      {isLoading && (
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Procesando...</span>
        </div>
      )}
    </div>
  );
}
