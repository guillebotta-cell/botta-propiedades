import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

interface PaymentButtonProps {
  propertyId: number;
  propertyTitle: string;
  propertyPrice: number;
}

export function PaymentButton({
  propertyId,
  propertyTitle,
  propertyPrice,
}: PaymentButtonProps) {
  const { user, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [paymentType, setPaymentType] = useState<"reserva" | "sena" | "comision">("reserva");
  const [customAmount, setCustomAmount] = useState("");

  const createCheckout = trpc.payments.createCheckoutSession.useMutation({
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        toast.info("Redirigiendo a la página de pago...");
        window.open(data.checkoutUrl, "_blank");
        setOpen(false);
      }
    },
    onError: (error) => {
      toast.error(error.message || "Error al crear la sesión de pago");
    },
  });

  const getDefaultAmount = () => {
    switch (paymentType) {
      case "reserva":
        return 50000; // $500 USD in cents
      case "sena":
        return 100000; // $1000 USD in cents
      case "comision":
        // 3% of property price
        return Math.round(propertyPrice * 0.03 * 100);
      default:
        return 50000;
    }
  };

  const getAmountInCents = () => {
    if (customAmount) {
      const amount = parseFloat(customAmount);
      if (!isNaN(amount) && amount > 0) {
        return Math.round(amount * 100);
      }
    }
    return getDefaultAmount();
  };

  const formatAmount = (cents: number) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const handlePayment = () => {
    const amount = getAmountInCents();
    if (amount < 50) {
      toast.error("El monto mínimo es $0.50 USD");
      return;
    }

    createCheckout.mutate({
      propertyId,
      amount,
      paymentType,
      description: `${paymentType.charAt(0).toUpperCase() + paymentType.slice(1)} - ${propertyTitle}`,
    });
  };

  if (!isAuthenticated) {
    return (
      <a href={getLoginUrl()}>
        <Button className="w-full">
          <CreditCard className="h-4 w-4 mr-2" />
          Iniciar sesión para pagar
        </Button>
      </a>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">
          <CreditCard className="h-4 w-4 mr-2" />
          Realizar pago
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Realizar pago</DialogTitle>
          <DialogDescription>
            Selecciona el tipo de pago y el monto para la propiedad:{" "}
            <span className="font-medium">{propertyTitle}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="paymentType">Tipo de pago</Label>
            <Select
              value={paymentType}
              onValueChange={(value: "reserva" | "sena" | "comision") => {
                setPaymentType(value);
                setCustomAmount("");
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona el tipo de pago" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="reserva">
                  Reserva - {formatAmount(50000)}
                </SelectItem>
                <SelectItem value="sena">
                  Seña - {formatAmount(100000)}
                </SelectItem>
                <SelectItem value="comision">
                  Comisión (3%) - {formatAmount(Math.round(propertyPrice * 0.03 * 100))}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">
              Monto personalizado (opcional, en USD)
            </Label>
            <Input
              id="amount"
              type="number"
              min="0.50"
              step="0.01"
              placeholder={`Por defecto: ${formatAmount(getDefaultAmount())}`}
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Deja vacío para usar el monto predeterminado
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total a pagar:</span>
              <span className="text-xl font-bold text-primary">
                {formatAmount(getAmountInCents())}
              </span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Serás redirigido a Stripe para completar el pago de forma segura.
            Puedes usar la tarjeta de prueba 4242 4242 4242 4242.
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handlePayment} disabled={createCheckout.isPending}>
            {createCheckout.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                <ExternalLink className="h-4 w-4 mr-2" />
                Ir a pagar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
