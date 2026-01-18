import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { handleStripeWebhook } from "../stripe/webhook";
import { runTrashCleanup, DEFAULT_RETENTION_DAYS } from "../cron/trashCleanup";
import { schedulePriceAlertsJob } from "../cron/priceAlertsCron";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  
  // Stripe webhook MUST be registered BEFORE body parsers
  app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), handleStripeWebhook);
  
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
    
    // Schedule trash cleanup to run daily at 3:00 AM
    scheduleTrashCleanup();
    
    // Schedule price alerts job to run every 6 hours
    schedulePriceAlertsJob();
  });
}

// Schedule trash cleanup cron job
function scheduleTrashCleanup() {
  const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
  
  // Calculate time until next 3:00 AM
  const now = new Date();
  const next3AM = new Date(now);
  next3AM.setHours(3, 0, 0, 0);
  
  // If it's already past 3 AM today, schedule for tomorrow
  if (now >= next3AM) {
    next3AM.setDate(next3AM.getDate() + 1);
  }
  
  const msUntilFirst = next3AM.getTime() - now.getTime();
  
  console.log(`[Trash Cleanup] Scheduled to run daily at 3:00 AM. First run in ${Math.round(msUntilFirst / 1000 / 60)} minutes.`);
  
  // First run at 3:00 AM
  setTimeout(() => {
    runTrashCleanup(DEFAULT_RETENTION_DAYS);
    
    // Then run every 24 hours
    setInterval(() => {
      runTrashCleanup(DEFAULT_RETENTION_DAYS);
    }, CLEANUP_INTERVAL_MS);
  }, msUntilFirst);
}

startServer().catch(console.error);
