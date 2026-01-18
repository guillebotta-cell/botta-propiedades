/**
 * Stripe Products Configuration
 * Define payment types for real estate transactions
 */

export const PAYMENT_TYPES = {
  RESERVA: {
    id: "reserva",
    name: "Reserva de Propiedad",
    description: "Reserva una propiedad para asegurar tu interés",
    defaultAmount: 50000, // $500 USD in cents
    currency: "usd",
  },
  SENA: {
    id: "sena",
    name: "Seña de Propiedad",
    description: "Pago de seña para iniciar el proceso de compra",
    defaultAmount: 100000, // $1000 USD in cents
    currency: "usd",
  },
  COMISION: {
    id: "comision",
    name: "Comisión Inmobiliaria",
    description: "Pago de comisión por servicios inmobiliarios",
    defaultAmount: 0, // Variable, calculated based on property price
    currency: "usd",
  },
} as const;

export type PaymentTypeId = keyof typeof PAYMENT_TYPES;

export function getPaymentType(id: string) {
  const normalizedId = id.toUpperCase() as PaymentTypeId;
  return PAYMENT_TYPES[normalizedId] || null;
}

export function calculateCommission(propertyPrice: number, percentage: number = 3): number {
  // Commission is typically 3% of property price
  return Math.round(propertyPrice * (percentage / 100) * 100); // Convert to cents
}
