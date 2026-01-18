import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock Stripe
vi.mock("stripe", () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      checkout: {
        sessions: {
          create: vi.fn().mockResolvedValue({
            id: "cs_test_123",
            url: "https://checkout.stripe.com/test",
          }),
          retrieve: vi.fn().mockResolvedValue({
            payment_status: "paid",
            customer_details: { email: "test@example.com" },
          }),
        },
      },
    })),
  };
});

// Mock the database module
vi.mock("./db", () => ({
  getPropertyById: vi.fn().mockImplementation((id: number) => {
    if (id === 1) {
      return Promise.resolve({
        id: 1,
        title: "Casa en Carrasco",
        address: "Av. Italia 1234",
        price: 350000,
      });
    }
    return Promise.resolve(null);
  }),
  createPayment: vi.fn().mockResolvedValue("pay_123"),
  getPaymentById: vi.fn().mockResolvedValue({
    id: 1,
    uniqueId: "pay_123",
    userId: 1,
    propertyId: 1,
    amount: 50000,
    currency: "USD",
    status: "pending",
  }),
  getUserPayments: vi.fn().mockResolvedValue([
    {
      id: 1,
      uniqueId: "pay_123",
      userId: 1,
      propertyId: 1,
      amount: 50000,
      currency: "USD",
      status: "completed",
      paymentType: "reserva",
      createdAt: new Date(),
    },
  ]),
  getPaymentByStripeId: vi.fn().mockResolvedValue({
    id: 1,
    stripePaymentIntentId: "pi_test_123",
  }),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: { origin: "http://localhost:3000" },
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAuthContext(role: "user" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    stripeCustomerId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: { origin: "http://localhost:3000" },
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("payments router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createCheckoutSession", () => {
    it("requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.payments.createCheckoutSession({
          propertyId: 1,
          amount: 50000,
          paymentType: "reserva",
        })
      ).rejects.toThrow("Please login");
    });

    it("creates checkout session for authenticated user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.payments.createCheckoutSession({
        propertyId: 1,
        amount: 50000,
        paymentType: "reserva",
      });

      expect(result.success).toBe(true);
      expect(result.checkoutUrl).toBeDefined();
      expect(result.sessionId).toBeDefined();
    });

    it("throws error for non-existent property", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.payments.createCheckoutSession({
          propertyId: 999,
          amount: 50000,
          paymentType: "reserva",
        })
      ).rejects.toThrow("Propiedad no encontrada");
    });

    it("accepts different payment types", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const reservaResult = await caller.payments.createCheckoutSession({
        propertyId: 1,
        amount: 50000,
        paymentType: "reserva",
      });
      expect(reservaResult.success).toBe(true);

      const senaResult = await caller.payments.createCheckoutSession({
        propertyId: 1,
        amount: 100000,
        paymentType: "sena",
      });
      expect(senaResult.success).toBe(true);

      const comisionResult = await caller.payments.createCheckoutSession({
        propertyId: 1,
        amount: 1050000,
        paymentType: "comision",
      });
      expect(comisionResult.success).toBe(true);
    });
  });

  describe("getSessionStatus", () => {
    it("requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.payments.getSessionStatus({ sessionId: "cs_test_123" })
      ).rejects.toThrow("Please login");
    });

    it("returns session status for authenticated user", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.payments.getSessionStatus({
        sessionId: "cs_test_123",
      });

      expect(result.status).toBe("paid");
      expect(result.customerEmail).toBe("test@example.com");
    });
  });

  describe("getUserPayments", () => {
    it("requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.payments.getUserPayments()).rejects.toThrow(
        "Please login"
      );
    });

    it("returns user payments", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.payments.getUserPayments();

      expect(result).toHaveLength(1);
      expect(result[0].status).toBe("completed");
      expect(result[0].paymentType).toBe("reserva");
    });
  });

  describe("getByStripeId", () => {
    it("requires admin role", async () => {
      const ctx = createAuthContext("user");
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.payments.getByStripeId({ stripePaymentIntentId: "pi_test_123" })
      ).rejects.toThrow("Acceso de administrador requerido");
    });

    it("returns payment for admin", async () => {
      const ctx = createAuthContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.payments.getByStripeId({
        stripePaymentIntentId: "pi_test_123",
      });

      expect(result).toBeDefined();
      expect(result?.stripePaymentIntentId).toBe("pi_test_123");
    });
  });
});
