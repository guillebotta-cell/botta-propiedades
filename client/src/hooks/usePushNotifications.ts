import { useState, useEffect, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

type PushPermissionState = "default" | "granted" | "denied" | "unsupported";

export function usePushNotifications() {
  const { isAuthenticated } = useAuth();
  const [permission, setPermission] = useState<PushPermissionState>("default");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  const utils = trpc.useUtils();

  // Get VAPID public key
  const { data: vapidData } = trpc.push.getVapidPublicKey.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Check subscription status
  const { data: hasSubscription, refetch: refetchSubscription } = trpc.push.hasSubscription.useQuery(
    undefined,
    {
      enabled: isAuthenticated,
    }
  );

  // Subscribe mutation
  const subscribeMutation = trpc.push.subscribe.useMutation({
    onSuccess: () => {
      setIsSubscribed(true);
      refetchSubscription();
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  // Unsubscribe mutation
  const unsubscribeMutation = trpc.push.unsubscribe.useMutation({
    onSuccess: () => {
      setIsSubscribed(false);
      refetchSubscription();
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  // Send test notification mutation
  const sendTestMutation = trpc.push.sendTest.useMutation();

  // Check if push notifications are supported
  const isSupported = typeof window !== "undefined" && 
    "serviceWorker" in navigator && 
    "PushManager" in window &&
    "Notification" in window;

  // Initialize service worker and check permission
  useEffect(() => {
    if (!isSupported) {
      setPermission("unsupported");
      return;
    }

    // Check current permission
    setPermission(Notification.permission as PushPermissionState);

    // Register service worker
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        setRegistration(reg);
        console.log("[Push] Service Worker registered");
      })
      .catch((err) => {
        console.error("[Push] Service Worker registration failed:", err);
        setError("Error al registrar el Service Worker");
      });
  }, [isSupported]);

  // Update subscription status from server
  useEffect(() => {
    if (hasSubscription !== undefined) {
      setIsSubscribed(hasSubscription);
    }
  }, [hasSubscription]);

  // Convert VAPID key to Uint8Array
  const urlBase64ToUint8Array = useCallback((base64String: string) => {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }, []);

  // Subscribe to push notifications
  const subscribe = useCallback(async () => {
    if (!isSupported || !registration || !vapidData?.publicKey) {
      setError("Las notificaciones push no están disponibles");
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Request notification permission
      const permissionResult = await Notification.requestPermission();
      setPermission(permissionResult as PushPermissionState);

      if (permissionResult !== "granted") {
        setError("Permiso de notificaciones denegado");
        setIsLoading(false);
        return false;
      }

      // Subscribe to push manager
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidData.publicKey),
      });

      const subscriptionJson = subscription.toJSON();

      // Save subscription to server
      await subscribeMutation.mutateAsync({
        endpoint: subscriptionJson.endpoint!,
        keys: {
          p256dh: subscriptionJson.keys!.p256dh,
          auth: subscriptionJson.keys!.auth,
        },
        userAgent: navigator.userAgent,
      });

      setIsLoading(false);
      return true;
    } catch (err: any) {
      console.error("[Push] Subscription error:", err);
      setError(err.message || "Error al suscribirse a notificaciones");
      setIsLoading(false);
      return false;
    }
  }, [isSupported, registration, vapidData, urlBase64ToUint8Array, subscribeMutation]);

  // Unsubscribe from push notifications
  const unsubscribe = useCallback(async () => {
    if (!registration) {
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const subscription = await registration.pushManager.getSubscription();
      
      if (subscription) {
        // Unsubscribe from push manager
        await subscription.unsubscribe();

        // Remove from server
        await unsubscribeMutation.mutateAsync({
          endpoint: subscription.endpoint,
        });
      }

      setIsLoading(false);
      return true;
    } catch (err: any) {
      console.error("[Push] Unsubscribe error:", err);
      setError(err.message || "Error al cancelar suscripción");
      setIsLoading(false);
      return false;
    }
  }, [registration, unsubscribeMutation]);

  // Send test notification
  const sendTestNotification = useCallback(async () => {
    if (!isSubscribed) {
      setError("Debes estar suscrito para enviar notificaciones de prueba");
      return false;
    }

    try {
      await sendTestMutation.mutateAsync();
      return true;
    } catch (err: any) {
      setError(err.message || "Error al enviar notificación de prueba");
      return false;
    }
  }, [isSubscribed, sendTestMutation]);

  return {
    isSupported,
    permission,
    isSubscribed,
    isLoading: isLoading || subscribeMutation.isPending || unsubscribeMutation.isPending,
    error,
    subscribe,
    unsubscribe,
    sendTestNotification,
    isSendingTest: sendTestMutation.isPending,
  };
}
