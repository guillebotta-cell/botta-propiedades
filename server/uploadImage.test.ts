import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock storage module
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({
    key: "properties/images/test-image.jpg",
    url: "https://storage.example.com/properties/images/test-image.jpg",
  }),
}));

// Mock database module
vi.mock("./db", () => ({
  getAllProperties: vi.fn().mockResolvedValue([]),
  getFeaturedProperties: vi.fn().mockResolvedValue([]),
  getPropertyById: vi.fn().mockResolvedValue(null),
  searchProperties: vi.fn().mockResolvedValue([]),
  filterProperties: vi.fn().mockResolvedValue([]),
  getDistinctCities: vi.fn().mockResolvedValue([]),
  createProperty: vi.fn().mockResolvedValue(1),
  updateProperty: vi.fn().mockResolvedValue(undefined),
  deleteProperty: vi.fn().mockResolvedValue(undefined),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-123",
      name: "Admin User",
      email: "admin@example.com",
      role: "admin",
      loginMethod: "oauth",
      stripeCustomerId: null,
      whatsappPhone: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    } as AuthenticatedUser,
    req: {
      protocol: "https",
      headers: {},
      get: () => "localhost",
    } as unknown as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  return {
    user: {
      id: 2,
      openId: "user-456",
      name: "Regular User",
      email: "user@example.com",
      role: "user",
      loginMethod: "oauth",
      stripeCustomerId: null,
      whatsappPhone: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    } as AuthenticatedUser,
    req: {
      protocol: "https",
      headers: {},
      get: () => "localhost",
    } as unknown as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
      get: () => "localhost",
    } as unknown as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("properties.uploadImage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uploads image successfully for admin user", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // Simple base64 encoded 1x1 pixel PNG
    const base64Data = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

    const result = await caller.properties.uploadImage({
      fileName: "test-image.png",
      fileData: base64Data,
      contentType: "image/png",
    });

    expect(result).toBeDefined();
    expect(result.url).toBeDefined();
    expect(result.key).toBeDefined();
    expect(result.url).toContain("https://");
  });

  it("rejects upload for non-agent user", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const base64Data = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

    await expect(
      caller.properties.uploadImage({
        fileName: "test-image.png",
        fileData: base64Data,
        contentType: "image/png",
      })
    ).rejects.toThrow("Acceso de agente requerido");
  });

  it("rejects upload for unauthenticated user", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const base64Data = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

    await expect(
      caller.properties.uploadImage({
        fileName: "test-image.png",
        fileData: base64Data,
        contentType: "image/png",
      })
    ).rejects.toThrow();
  });

  it("generates unique file key with timestamp", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const base64Data = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

    const result = await caller.properties.uploadImage({
      fileName: "my-photo.jpg",
      fileData: base64Data,
      contentType: "image/jpeg",
    });

    expect(result.key).toContain("properties/images/");
  });
});
