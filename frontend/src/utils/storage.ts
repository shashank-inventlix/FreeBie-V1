import AsyncStorage from "@react-native-async-storage/async-storage";
import { logger } from "./logger";

export const storage = {
  async get<T = string>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value === null) return null;
      try {
        return JSON.parse(value) as T;
      } catch {
        return value as unknown as T;
      }
    } catch (error) {
      logger.error("[Storage] Failed to get item", { key, error });
      return null;
    }
  },

  async set(key: string, value: unknown): Promise<boolean> {
    try {
      const serializedValue =
        typeof value === "string" ? value : JSON.stringify(value);
      await AsyncStorage.setItem(key, serializedValue);
      return true;
    } catch (error) {
      logger.error("[Storage] Failed to set item", { key, error });
      return false;
    }
  },

  async remove(key: string): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      logger.error("[Storage] Failed to remove item", { key, error });
      return false;
    }
  },

  async clear(): Promise<boolean> {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (error) {
      logger.error("[Storage] Failed to clear storage", { error });
      return false;
    }
  },

  async getMultiple(keys: string[]): Promise<Record<string, unknown>> {
    try {
      const pairs = await AsyncStorage.multiGet(keys);
      const result: Record<string, unknown> = {};
      pairs.forEach(([key, value]: [string, string | null]) => {
        if (value !== null) {
          try {
            result[key] = JSON.parse(value);
          } catch {
            result[key] = value;
          }
        }
      });
      return result;
    } catch (error) {
      logger.error("[Storage] Failed to get multiple items", { error });
      return {};
    }
  },
};

export default storage;
