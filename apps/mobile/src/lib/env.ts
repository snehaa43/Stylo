export function getMobileEnv() {
  const supabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? "").trim();
  const supabaseAnonKey = (
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? ""
  ).trim();
  const apiBaseUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? "")
    .trim()
    .replace(/\/+$/, "");

  return {
    supabaseUrl,
    supabaseAnonKey,
    apiBaseUrl,
    isSupabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
    isApiConfigured: Boolean(apiBaseUrl),
  };
}
