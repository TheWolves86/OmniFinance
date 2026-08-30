import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { db } from "@/src/db";
import { STORAGE_KEYS } from "@/src/constants/storageKeys";
import { resetInitFlag } from "@/src/db/initialize";
import { seedDatabase } from "@/src/db/seed";

/**
 * Reset Financial Data: deletes all user financial records while preserving
 * onboarding state, AI configuration, categories, and app setup.
 * After clearing, re-seeds the default Cash account.
 */
export async function resetFinancialData() {
  try {
    await db.withExclusiveTransactionAsync(async () => {
      const tables = [
        "accounts",
        "transactions",
        "transfers",
        "goals",
        "budgets",
        "loans",
        "recurring_transactions",
        "insurance",
        "bills",
        "detected_transactions",
        "portfolio",
        "app_notifications",
      ];
      for (const table of tables) {
        await db.execAsync(`DELETE FROM ${table};`);
      }
    });

    // Re-seed default Cash account (categories are preserved, seedDatabase
    // checks count before inserting so it will only add the default account)
    await seedDatabase();
  } catch (error) {
    console.error("Error resetting financial data: " + String(error));
    throw error;
  }
}

/**
 * Reset Everything: complete factory reset. Deletes ALL database rows,
 * clears AsyncStorage, clears SecureStore keys, and resets the database
 * initialization flag. After this, the app should navigate to onboarding.
 */
export async function resetEverything() {
  try {
    await db.withExclusiveTransactionAsync(async () => {
      const allTables = [
        "accounts",
        "categories",
        "transactions",
        "goals",
        "budgets",
        "loans",
        "recurring_transactions",
        "insurance",
        "portfolio",
        "transfers",
        "bills",
        "settings",
        "detected_transactions",
        "app_notifications",
      ];
      for (const table of allTables) {
        await db.execAsync(`DELETE FROM ${table};`);
      }
    });

    // Clear all AsyncStorage keys
    try {
      const asyncKeys = await AsyncStorage.getAllKeys();
      if (asyncKeys.length > 0) await AsyncStorage.multiRemove(asyncKeys as string[]);
    } catch { /* AsyncStorage may be empty */ }

    // Clear all SecureStore keys related to AI and API
    const secureKeys = [
      STORAGE_KEYS.AI_API_KEY_GEMINI,
      STORAGE_KEYS.AI_API_KEY_ANTHROPIC,
      STORAGE_KEYS.AI_API_KEY_OPENAI,
      STORAGE_KEYS.AI_API_KEY_XAI,
      STORAGE_KEYS.API_KEY,
    ];
    for (const key of secureKeys) {
      try { await SecureStore.deleteItemAsync(key); } catch { /* key may not exist */ }
    }

    // Reset database initialization flag so it re-initializes on next startup
    resetInitFlag();
  } catch (error) {
    console.error("Error resetting everything: " + String(error));
    throw error;
  }
}
