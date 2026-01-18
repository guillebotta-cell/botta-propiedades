import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Loader2, XCircle, Home, FileText } from "lucide-react";
import { Link, useSearch } from "wouter";

export default function PaymentSuccess() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const sessionId = params.get("session_id");

  const { data: sessionStatus, isLoading, error } = trpc.payments.getSessionStatus.useQuery(
    { sessionId: sessionId || "" },
    { enabled: !!sessionId }
  );

  if (!sessionId) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardHeader className="text-center">
              <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
              <CardTitle>Sesión no encontrada</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground mb-6">
                No se encontró información de la sesión de pago.
              </p>
              <Link href="/">
                <Button>
                  <Home className="h-4 w-4 mr-2" />
                  Volver al inicio
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Verificando estado del pago...</p>
          </div>
        </main>
      </div>
    );
  }

  const isPaid = sessionStatus?.status === "paid";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            {isPaid ? (
              <>
                <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <CardTitle className="text-2xl">¡Pago exitoso!</CardTitle>
              </>
            ) : (
              <>
                <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
                <CardTitle className="text-2xl">Pago pendiente</CardTitle>
              </>
            )}
          </CardHeader>
          <CardContent className="text-center space-y-6">
            {isPaid ? (
              <>
                <p className="text-muted-foreground">
                  Tu pago ha sido procesado correctamente. Recibirás un correo de
                  confirmación en{" "}
                  <span className="font-medium text-foreground">
                    {sessionStatus?.customerEmail || "tu email registrado"}
                  </span>
                  .
                </p>
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">
                    Nuestro equipo se pondrá en contacto contigo para coordinar
                    los siguientes pasos.
                  </p>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground">
                El pago aún está siendo procesado. Por favor, espera unos
                momentos o contacta con soporte si el problema persiste.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/properties">
                <Button variant="outline">
                  <Home className="h-4 w-4 mr-2" />
                  Ver propiedades
                </Button>
              </Link>
              <Link href="/payments">
                <Button>
                  <FileText className="h-4 w-4 mr-2" />
                  Mis pagos
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
