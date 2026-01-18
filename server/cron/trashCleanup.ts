/**
 * Cron job for automatic trash cleanup
 * This script permanently deletes properties that have been in the trash
 * for longer than the configured retention period (default: 30 days)
 */

import { cleanupOldDeletedProperties } from "../db";

const DEFAULT_RETENTION_DAYS = 30;

export async function runTrashCleanup(retentionDays: number = DEFAULT_RETENTION_DAYS): Promise<{
  success: boolean;
  deletedCount: number;
  deletedIds: number[];
  timestamp: Date;
}> {
  console.log(`[Trash Cleanup] Starting cleanup of properties older than ${retentionDays} days...`);
  
  try {
    const result = await cleanupOldDeletedProperties(retentionDays);
    
    console.log(`[Trash Cleanup] Completed. Deleted ${result.deletedCount} properties.`);
    if (result.deletedCount > 0) {
      console.log(`[Trash Cleanup] Deleted property IDs: ${result.deletedIds.join(", ")}`);
    }
    
    return {
      success: true,
      deletedCount: result.deletedCount,
      deletedIds: result.deletedIds,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error("[Trash Cleanup] Error during cleanup:", error);
    return {
      success: false,
      deletedCount: 0,
      deletedIds: [],
      timestamp: new Date(),
    };
  }
}

// Export for use in scheduled tasks
export { DEFAULT_RETENTION_DAYS };
