import "react-native-url-polyfill/auto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { getMobileEnv } from "./env";

const SECURE_STORE_CHUNK_SIZE = 1800;

/**
 * Chunked SecureStore adapter: Supabase Auth JWT sessions regularly exceed
 * iOS Keychain's 2048-byte limit per item, so large values are split safely
 * across indexed SecureStore keys.
 */
const chunkedSecureStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === "web") {
      try {
        return typeof localStorage !== "undefined"
          ? localStorage.getItem(key)
          : null;
      } catch {
        return null;
      }
    }

    const chunkCountStr = await SecureStore.getItemAsync(`${key}__chunks`);
    if (!chunkCountStr) {
      return SecureStore.getItemAsync(key);
    }

    const count = Number(chunkCountStr);
    if (!Number.isFinite(count) || count <= 0) return null;

    const parts: string[] = [];
    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(`${key}__chunk_${i}`);
      if (part === null) return null;
      parts.push(part);
    }
    return parts.join("");
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") {
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(key, value);
        }
      } catch {
        // Ignore storage errors on web preview
      }
      return;
    }

    await this.removeItem(key);

    if (value.length <= SECURE_STORE_CHUNK_SIZE) {
      await SecureStore.setItemAsync(key, value);
      return;
    }

    const chunks: string[] = [];
    for (let offset = 0; offset < value.length; offset += SECURE_STORE_CHUNK_SIZE) {
      chunks.push(value.slice(offset, offset + SECURE_STORE_CHUNK_SIZE));
    }

    await Promise.all(
      chunks.map((chunk, idx) =>
        SecureStore.setItemAsync(`${key}__chunk_${idx}`, chunk)
      )
    );
    await SecureStore.setItemAsync(`${key}__chunks`, String(chunks.length));
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === "web") {
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.removeItem(key);
        }
      } catch {
        // Ignore
      }
      return;
    }

    const chunkCountStr = await SecureStore.getItemAsync(`${key}__chunks`);
    if (chunkCountStr) {
      const count = Number(chunkCountStr);
      if (Number.isFinite(count) && count > 0) {
        await Promise.all(
          Array.from({ length: count }, (_, idx) =>
            SecureStore.deleteItemAsync(`${key}__chunk_${idx}`)
          )
        );
      }
      await SecureStore.deleteItemAsync(`${key}__chunks`);
    }
    await SecureStore.deleteItemAsync(key);
  },
};

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const { supabaseUrl, supabaseAnonKey } = getMobileEnv();
  const safeUrl = supabaseUrl || "https://placeholder.supabase.co";
  const safeKey = supabaseAnonKey || "placeholder-anon-key";

  cachedClient = createClient(safeUrl, safeKey, {
    auth: {
      storage: chunkedSecureStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });

  return cachedClient;
}
