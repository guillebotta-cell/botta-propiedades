import { processPriceDecreaseNotifications } from "../priceAlerts/priceAlertService";

/**
 * Price Alerts Cron Job
 * 
 * Runs periodically to detect price decreases in properties
 * and send WhatsApp notifications to users who have them as favorites.
 */

const PRICE_ALERTS_INTERVAL_MS = 6 * 60 * 60 * 1000; // Every 6 hours

/**
 * Run the price alerts job
 */
export async function runPriceAlertsJob(): Promise<void> {
  console.log("[PriceAlerts Cron] Starting price alerts job...");
  
  try {
    const result = await processPriceDecreaseNotifications();
    
    console.log(`[PriceAlerts Cron] Job completed:
      - Price changes processed: ${result.processed}
      - Notifications sent: ${result.notificationsSent}
      - Errors: ${result.errors.length}`);
    
    if (result.errors.length > 0) {
      console.error("[PriceAlerts Cron] Errors:", result.errors);
    }
  } catch (error) {
    console.error("[PriceAlerts Cron] Job failed:", error);
  }
}

/**
 * Schedule the price alerts cron job
 * Runs every 6 hours starting from the next hour mark
 */
export function schedulePriceAlertsJob(): void {
  // Calculate time until next hour
  const now = new Date();
  const nextHour = new Date(now);
  nextHour.setMinutes(0, 0, 0);
  nextHour.setHours(nextHour.getHours() + 1);
  
  const msUntilFirst = nextHour.getTime() - now.getTime();
  
  console.log(`[PriceAlerts Cron] Scheduled to run every 6 hours. First run in ${Math.round(msUntilFirst / 1000 / 60)} minutes.`);
  
  // First run at next hour
  setTimeout(() => {
    runPriceAlertsJob();
    
    // Then run every 6 hours
    setInterval(() => {
      runPriceAlertsJob();
    }, PRICE_ALERTS_INTERVAL_MS);
  }, msUntilFirst);
}

/**
 * Run the job immediately (for testing or manual trigger)
 */
export async function runPriceAlertsNow(): Promise<{
  processed: number;
  notificationsSent: number;
  errors: string[];
}> {
  console.log("[PriceAlerts] Running job manually...");
  return await processPriceDecreaseNotifications();
}
