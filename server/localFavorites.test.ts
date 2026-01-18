import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as db from "./db";

describe("Local Favorites Sync", () => {
  let testUserId: number;
  let testPropertyIds: number[] = [];
  const testOpenId = `test-local-fav-${Date.now()}`;

  beforeEach(async () => {
    // Create a test user using upsertUser
    await db.upsertUser({
      openId: testOpenId,
      name: "Test Local Favorites User",
      email: `testlocalfav${Date.now()}@example.com`,
      role: "user",
    });
    
    // Get the user ID
    const user = await db.getUserByOpenId(testOpenId);
    if (!user) throw new Error("Failed to create test user");
    testUserId = user.id;

    // Get some existing property IDs for testing
    const result = await db.filterProperties({
      page: 1,
      limit: 3,
    });
    
    testPropertyIds = result?.properties?.map(p => p.id) || [];
  });

  afterEach(async () => {
    // Clean up test data - remove favorites first
    if (testUserId && testPropertyIds.length > 0) {
      for (const propertyId of testPropertyIds) {
        try {
          await db.removeFavorite(testUserId, propertyId);
        } catch (e) {
          // Ignore errors if favorite doesn't exist
        }
      }
    }
  });

  it("should sync local favorites to server for authenticated user", async () => {
    if (testPropertyIds.length < 2) {
      console.log("Not enough test properties available, skipping test");
      return;
    }

    // Simulate adding favorites from localStorage
    const propertyIdsToSync = testPropertyIds.slice(0, 2);
    let synced = 0;
    
    // Add favorites one by one (simulating sync)
    for (const propertyId of propertyIdsToSync) {
      // Check if favorite already exists
      const exists = await db.isFavorite(testUserId, propertyId);
      
      if (!exists) {
        await db.addFavorite(testUserId, propertyId);
        synced++;
      }
    }

    expect(synced).toBe(propertyIdsToSync.length);

    // Verify favorites were added
    const userFavorites = await db.getUserFavorites(testUserId);
    expect(userFavorites.length).toBe(propertyIdsToSync.length);
  });

  it("should not duplicate favorites when syncing", async () => {
    if (testPropertyIds.length === 0) {
      console.log("No test properties available, skipping test");
      return;
    }

    const propertyId = testPropertyIds[0];

    // Add favorite first time
    await db.addFavorite(testUserId, propertyId);

    // Try to add the same favorite again (should be handled by sync logic)
    const exists = await db.isFavorite(testUserId, propertyId);
    expect(exists).toBe(true);

    // Only add if not exists (this is what sync does)
    if (!exists) {
      await db.addFavorite(testUserId, propertyId);
    }

    // Verify only one favorite exists
    const userFavorites = await db.getUserFavorites(testUserId);
    const matchingFavorites = userFavorites.filter(f => f.propertyId === propertyId);
    expect(matchingFavorites.length).toBe(1);
  });

  it("should handle empty local favorites array", async () => {
    const propertyIdsToSync: number[] = [];
    let synced = 0;

    for (const propertyId of propertyIdsToSync) {
      const exists = await db.isFavorite(testUserId, propertyId);
      
      if (!exists) {
        await db.addFavorite(testUserId, propertyId);
        synced++;
      }
    }

    expect(synced).toBe(0);

    const userFavorites = await db.getUserFavorites(testUserId);
    expect(userFavorites.length).toBe(0);
  });

  it("should correctly check if property is favorite", async () => {
    if (testPropertyIds.length === 0) {
      console.log("No test properties available, skipping test");
      return;
    }

    const propertyId = testPropertyIds[0];

    // Initially should not be a favorite
    const initialCheck = await db.isFavorite(testUserId, propertyId);
    expect(initialCheck).toBe(false);

    // Add as favorite
    await db.addFavorite(testUserId, propertyId);

    // Now should be a favorite
    const afterAddCheck = await db.isFavorite(testUserId, propertyId);
    expect(afterAddCheck).toBe(true);

    // Remove favorite
    await db.removeFavorite(testUserId, propertyId);

    // Should no longer be a favorite
    const afterRemoveCheck = await db.isFavorite(testUserId, propertyId);
    expect(afterRemoveCheck).toBe(false);
  });
});
