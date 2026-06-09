import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { logger } from "./logger";
import storage from "./storage";

const isSecureStoreAvailable = Platform.OS !== "web";

export const secureStorage = {
  async get(key: string): Promise<string | null> {
    try {
      if (isSecureStoreAvailable) {
        return await SecureStore.getItemAsync(key);
      }
      return await storage.get<string>(key);
    } catch (error) {
      logger.error("[SecureStorage] Failed to get item", { key, error });
      return null;
    }
  },

  async set(key: string, value: string): Promise<boolean> {
    try {
      if (isSecureStoreAvailable) {
        await SecureStore.setItemAsync(key, value);
      } else {
        await storage.set(key, value);
      }
      return true;
    } catch (error) {
      logger.error("[SecureStorage] Failed to set item", { key, error });
      return false;
    }
  },

  async remove(key: string): Promise<boolean> {
    try {
      if (isSecureStoreAvailable) {
        await SecureStore.deleteItemAsync(key);
      } else {
        await storage.remove(key);
      }
      return true;
    } catch (error) {
      logger.error("[SecureStorage] Failed to remove item", { key, error });
      return false;
    }
  },
};

export default secureStorage;
