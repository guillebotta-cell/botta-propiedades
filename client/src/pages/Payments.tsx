import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CreditCard,
  Loader2,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  LogIn,
} from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

export default function Payments() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { data: payments = [], isLoading } = trpc.payments.getUserPayments.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardHeader className="text-center">
              <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <CardTitle>Inicia sesión para ver tus pagos</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground mb-6">
                Necesitas iniciar sesión para acceder a tu historial de pagos.
              </p>
              <a href={getLoginUrl()}>
                <Button>
                  <LogIn className="h-4 w-4 mr-2" />
                  Iniciar sesión
                </Button>
              </a>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Completado
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            Pendiente
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Fallido
          </Badge>
        );
      case "refunded":
        return (
          <Badge variant="outline">
            <RefreshCw className="h-3 w-3 mr-1" />
            Reembolsado
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPaymentTypeLabel = (type: string) => {
    switch (type) {
      case "reserva":
        return "Reserva";
      case "sena":
        return "Seña";
      case "comision":
        return "Comisión";
      default:
        return type;
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("es-UY", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (amount: number, currency: string) => {
    // Amount is stored in cents
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: currency,
    }).format(amount / 100);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold">Mis Pagos</h1>
              <p className="text-muted-foreground mt-1">
                Historial de transacciones y pagos realizados
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : payments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No hay pagos registrados
                </h3>
                <p className="text-muted-foreground mb-6">
                  Aún no has realizado ningún pago. Explora nuestras propiedades
                  y realiza una reserva.
                </p>
                <Link href="/properties">
                  <Button>Ver propiedades</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Historial de pagos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Descripción</TableHead>
                      <TableHead>Monto</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="whitespace-nowrap">
                          {formatDate(payment.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {getPaymentTypeLabel(payment.paymentType)}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {payment.description || "-"}
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatAmount(payment.amount, payment.currency)}
                        </TableCell>
                        <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Payment info */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Información sobre pagos</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none text-muted-foreground">
              <ul className="space-y-2">
                <li>
                  <strong>Reserva:</strong> Pago inicial para asegurar tu interés
                  en una propiedad. Generalmente es reembolsable si decides no
                  continuar.
                </li>
                <li>
                  <strong>Seña:</strong> Pago formal que inicia el proceso de
                  compra. Este monto se descuenta del precio final de la
                  propiedad.
                </li>
                <li>
                  <strong>Comisión:</strong> Honorarios por servicios
                  inmobiliarios prestados durante la transacción.
                </li>
              </ul>
              <p className="mt-4">
                Para cualquier consulta sobre tus pagos, no dudes en{" "}
                <Link href="/#contact" className="text-primary hover:underline">
                  contactarnos
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
