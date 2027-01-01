import { createAdminClient } from "@/lib/supabase/admin";

export type GeminiUsageStatus = "ok" | "fallback" | "error" | "cache_hit";

export type UsageRange = "24h" | "7d" | "30d" | "all";

export interface UserOutfitUsageSnapshot {
  userId: string;
  totalGenerations: number;
  totalOutfitsGenerated: number;
  geminiGenerations: number;
  fallbackGenerations: number;
  lastOccasion: string | null;
  lastGeneratedAt: string | null;
}

export interface AdminOperationSummary {
  operation: string;
  totalCalls: number;
  okCalls: number;
  errorCalls: number;
  fallbackCalls: number;
  cacheHits: number;
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
  avgLatencyMs: number;
}

export interface AdminUserUsageRow {
  userId: string;
  name: string | null;
  email: string | null;
  totalGenerations: number;
  totalOutfitsGenerated: number;
  geminiGenerations: number;
  fallbackGenerations: number;
  lastOccasion: string | null;
  lastGeneratedAt: string | null;
  geminiCallsInRange: number;
  tokensInRange: number;
}

export interface AdminDailyPoint {
  date: string; // YYYY-MM-DD
  geminiCalls: number;
  errors: number;
  tokens: number;
  outfitGenerations: number;
}

export interface AdminRecentGeminiCall {
  id: string;
  createdAt: string;
  userId: string | null;
  userEmail: string | null;
  operation: string;
  model: string;
  status: GeminiUsageStatus;
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
  latencyMs: number;
  errorCode: string | null;
}

export interface AdminUsageDashboardReport {
  range: UsageRange;
  generatedAt: string;
  supabaseAdminConfigured: boolean;
  migrationMissing: boolean;
  summary: {
    totalGeminiCalls: number;
    successfulCalls: number;
    errorCalls: number;
    fallbackCalls: number;
    cacheHits: number;
    successRatePct: number;
    promptTokens: number;
    outputTokens: number;
    totalTokens: number;
    avgLatencyMs: number;
    estimatedCostUsd: number;
    totalOutfitGenerationsAllTime: number;
    totalOutfitsGeneratedAllTime: number;
    activeUsersWithGenerations: number;
  };
  dailySeries: AdminDailyPoint[];
  byOperation: AdminOperationSummary[];
  users: AdminUserUsageRow[];
  recentCalls: AdminRecentGeminiCall[];
}

// Reference estimate for Gemini 2.5 Flash standard text/multimodal pricing
// ($0.30 / 1M input tokens, $2.50 / 1M output tokens — clearly labeled as estimate).
const ESTIMATED_INPUT_USD_PER_MILLION = 0.3;
const ESTIMATED_OUTPUT_USD_PER_MILLION = 2.5;

export function estimateGeminiCostUsd(
  promptTokens: number,
  outputTokens: number
): number {
  const inputCost = (promptTokens / 1_000_000) * ESTIMATED_INPUT_USD_PER_MILLION;
  const outputCost = (outputTokens / 1_000_000) * ESTIMATED_OUTPUT_USD_PER_MILLION;
  return Number((inputCost + outputCost).toFixed(5));
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

/**
 * Atomically increments a user's server-side outfit generation counter.
 * Never throws so tracking hiccups never break outfit generation.
 */
export async function recordOutfitGenerationUsage(params: {
  userId: string;
  outfitCount: number;
  usedFallback: boolean;
  occasion?: string | null;
}): Promise<UserOutfitUsageSnapshot | null> {
  if (process.env.NODE_ENV === "test") return null;

  const admin = createAdminClient();
  if (!admin) return null;

  try {
    const { data, error } = await admin.rpc("increment_user_outfit_usage", {
      p_user_id: params.userId,
      p_outfits_count: Math.max(0, Math.floor(params.outfitCount)),
      p_used_fallback: params.usedFallback,
      p_occasion: params.occasion ?? null,
    });

    if (!error && Array.isArray(data) && data[0]) {
      return {
        userId: params.userId,
        totalGenerations: data[0].total_generations,
        totalOutfitsGenerated: data[0].total_outfits_generated,
        geminiGenerations: data[0].gemini_generations,
        fallbackGenerations: data[0].fallback_generations,
        lastOccasion: params.occasion ?? null,
        lastGeneratedAt: new Date().toISOString(),
      };
    }

    // Fallback path if table exists without RPC function
    if (error && !isMissingTableError(error)) {
      const { data: existing } = await admin
        .from("user_outfit_usage")
        .select("*")
        .eq("user_id", params.userId)
        .maybeSingle();

      const nextTotal = (existing?.total_generations ?? 0) + 1;
      const nextOutfits =
        (existing?.total_outfits_generated ?? 0) + Math.max(0, params.outfitCount);
      const nextGemini =
        (existing?.gemini_generations ?? 0) + (params.usedFallback ? 0 : 1);
      const nextFallback =
        (existing?.fallback_generations ?? 0) + (params.usedFallback ? 1 : 0);
      const nowIso = new Date().toISOString();

      await admin.from("user_outfit_usage").upsert({
        user_id: params.userId,
        total_generations: nextTotal,
        total_outfits_generated: nextOutfits,
        gemini_generations: nextGemini,
        fallback_generations: nextFallback,
        last_occasion: params.occasion ?? existing?.last_occasion ?? null,
        last_generated_at: nowIso,
        updated_at: nowIso,
      });

      return {
        userId: params.userId,
        totalGenerations: nextTotal,
        totalOutfitsGenerated: nextOutfits,
        geminiGenerations: nextGemini,
        fallbackGenerations: nextFallback,
        lastOccasion: params.occasion ?? null,
        lastGeneratedAt: nowIso,
      };
    }
  } catch (err) {
    console.warn(
      "[stylo-usage] Failed to increment user_outfit_usage:",
      err instanceof Error ? err.message : "unknown"
    );
  }

  return null;
}

/**
 * Records a single Gemini API invocation (or cache hit / fallback) server-side.
 * Never logs prompts, images, or secrets.
 */
export async function recordGeminiUsageLog(params: {
  userId?: string | null;
  operation: string;
  model: string;
  status: GeminiUsageStatus;
  promptTokens?: number;
  outputTokens?: number;
  latencyMs?: number;
  errorCode?: string | null;
}): Promise<void> {
  if (process.env.NODE_ENV === "test") return;

  const admin = createAdminClient();
  if (!admin) return;

  const promptTokens = Math.max(0, Math.round(params.promptTokens ?? 0));
  const outputTokens = Math.max(0, Math.round(params.outputTokens ?? 0));
  const totalTokens = promptTokens + outputTokens;
  const latencyMs = Math.max(0, Math.round(params.latencyMs ?? 0));

  try {
    await admin.from("gemini_usage_logs").insert({
      user_id: params.userId ?? null,
      operation: params.operation,
      model: params.model,
      status: params.status,
      prompt_tokens: promptTokens,
      output_tokens: outputTokens,
      total_tokens: totalTokens,
      latency_ms: latencyMs,
      error_code: params.errorCode ? params.errorCode.slice(0, 120) : null,
    });
  } catch (err) {
    console.warn(
      "[stylo-usage] Failed to record gemini_usage_logs:",
      err instanceof Error ? err.message : "unknown"
    );
  }
}

export async function getUserOutfitUsage(
  userId: string
): Promise<UserOutfitUsageSnapshot> {
  const empty: UserOutfitUsageSnapshot = {
    userId,
    totalGenerations: 0,
    totalOutfitsGenerated: 0,
    geminiGenerations: 0,
    fallbackGenerations: 0,
    lastOccasion: null,
    lastGeneratedAt: null,
  };

  const admin = createAdminClient();
  if (!admin) return empty;

  const { data } = await admin
    .from("user_outfit_usage")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) return empty;

  return {
    userId: data.user_id,
    totalGenerations: data.total_generations,
    totalOutfitsGenerated: data.total_outfits_generated,
    geminiGenerations: data.gemini_generations,
    fallbackGenerations: data.fallback_generations,
    lastOccasion: data.last_occasion,
    lastGeneratedAt: data.last_generated_at,
  };
}

function getRangeStartIso(range: UsageRange): string | null {
  const now = Date.now();
  if (range === "24h") return new Date(now - 24 * 60 * 60 * 1000).toISOString();
  if (range === "7d") return new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
  if (range === "30d") return new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
  return null;
}

export async function getAdminUsageDashboardData(
  range: UsageRange = "7d"
): Promise<AdminUsageDashboardReport> {
  const generatedAt = new Date().toISOString();
  const emptyReport = (
    supabaseAdminConfigured: boolean,
    migrationMissing: boolean
  ): AdminUsageDashboardReport => ({
    range,
    generatedAt,
    supabaseAdminConfigured,
    migrationMissing,
    summary: {
      totalGeminiCalls: 0,
      successfulCalls: 0,
      errorCalls: 0,
      fallbackCalls: 0,
      cacheHits: 0,
      successRatePct: 0,
      promptTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      avgLatencyMs: 0,
      estimatedCostUsd: 0,
      totalOutfitGenerationsAllTime: 0,
      totalOutfitsGeneratedAllTime: 0,
      activeUsersWithGenerations: 0,
    },
    dailySeries: [],
    byOperation: [],
    users: [],
    recentCalls: [],
  });

  const admin = createAdminClient();
  if (!admin) {
    return emptyReport(false, false);
  }

  const sinceIso = getRangeStartIso(range);

  let logsQuery = admin
    .from("gemini_usage_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5000);

  if (sinceIso) {
    logsQuery = logsQuery.gte("created_at", sinceIso);
  }

  const [
    { data: logRows, error: logErr },
    { data: usageRows, error: usageErr },
    { data: profileRows },
    authUsersResult,
  ] = await Promise.all([
    logsQuery,
    admin
      .from("user_outfit_usage")
      .select("*")
      .order("total_generations", { ascending: false })
      .limit(500),
    admin.from("profiles").select("id, name"),
    admin.auth.admin.listUsers({ page: 1, perPage: 500 }).catch(() => ({
      data: { users: [] as { id: string; email?: string | null }[] },
    })),
  ]);

  if (isMissingTableError(logErr) || isMissingTableError(usageErr)) {
    return emptyReport(true, true);
  }

  const logs = logRows ?? [];
  const usages = usageRows ?? [];
  const profilesById = new Map<string, string | null>(
    (profileRows ?? []).map((p) => [p.id, p.name])
  );
  const emailsById = new Map<string, string | null>(
    (authUsersResult.data?.users ?? []).map((u) => [u.id, u.email ?? null])
  );

  // Aggregate summary, operation breakdown, daily series, and per-user range stats
  let successfulCalls = 0;
  let errorCalls = 0;
  let fallbackCalls = 0;
  let cacheHits = 0;
  let promptTokens = 0;
  let outputTokens = 0;
  let totalTokens = 0;
  let latencySum = 0;
  let latencyCount = 0;

  const opMap = new Map<
    string,
    AdminOperationSummary & { latencySum: number; latencyCount: number }
  >();
  const dayMap = new Map<string, AdminDailyPoint>();
  const userRangeStats = new Map<string, { calls: number; tokens: number }>();

  for (const row of logs) {
    const status = row.status as GeminiUsageStatus;
    if (status === "ok") successfulCalls++;
    else if (status === "error") errorCalls++;
    else if (status === "fallback") fallbackCalls++;
    else if (status === "cache_hit") cacheHits++;

    promptTokens += row.prompt_tokens;
    outputTokens += row.output_tokens;
    totalTokens += row.total_tokens;
    if (status !== "cache_hit" && row.latency_ms > 0) {
      latencySum += row.latency_ms;
      latencyCount++;
    }

    // By operation
    const opEntry = opMap.get(row.operation) ?? {
      operation: row.operation,
      totalCalls: 0,
      okCalls: 0,
      errorCalls: 0,
      fallbackCalls: 0,
      cacheHits: 0,
      promptTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      avgLatencyMs: 0,
      latencySum: 0,
      latencyCount: 0,
    };
    opEntry.totalCalls++;
    if (status === "ok") opEntry.okCalls++;
    else if (status === "error") opEntry.errorCalls++;
    else if (status === "fallback") opEntry.fallbackCalls++;
    else if (status === "cache_hit") opEntry.cacheHits++;
    opEntry.promptTokens += row.prompt_tokens;
    opEntry.outputTokens += row.output_tokens;
    opEntry.totalTokens += row.total_tokens;
    if (status !== "cache_hit" && row.latency_ms > 0) {
      opEntry.latencySum += row.latency_ms;
      opEntry.latencyCount++;
    }
    opMap.set(row.operation, opEntry);

    // Daily trend
    const dayKey = row.created_at.slice(0, 10);
    const dayEntry = dayMap.get(dayKey) ?? {
      date: dayKey,
      geminiCalls: 0,
      errors: 0,
      tokens: 0,
      outfitGenerations: 0,
    };
    if (status !== "cache_hit") dayEntry.geminiCalls++;
    if (status === "error") dayEntry.errors++;
    dayEntry.tokens += row.total_tokens;
    if (row.operation === "outfit_recommendation" && (status === "ok" || status === "cache_hit")) {
      dayEntry.outfitGenerations++;
    }
    dayMap.set(dayKey, dayEntry);

    // Per-user range stats
    if (row.user_id) {
      const current = userRangeStats.get(row.user_id) ?? { calls: 0, tokens: 0 };
      if (status !== "cache_hit") current.calls++;
      current.tokens += row.total_tokens;
      userRangeStats.set(row.user_id, current);
    }
  }

  const liveCalls = successfulCalls + errorCalls;
  const successRatePct =
    liveCalls > 0 ? Math.round((successfulCalls / liveCalls) * 100) : 100;
  const avgLatencyMs =
    latencyCount > 0 ? Math.round(latencySum / latencyCount) : 0;

  const byOperation: AdminOperationSummary[] = Array.from(opMap.values())
    .map(({ latencySum: lSum, latencyCount: lCnt, ...rest }) => ({
      ...rest,
      avgLatencyMs: lCnt > 0 ? Math.round(lSum / lCnt) : 0,
    }))
    .sort((a, b) => b.totalCalls - a.totalCalls);

  const dailySeries = Array.from(dayMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  // Merge all users who have outfit usage OR Gemini logs in the selected range
  const allUserIds = new Set<string>([
    ...usages.map((u) => u.user_id),
    ...userRangeStats.keys(),
  ]);
  const usageById = new Map(usages.map((u) => [u.user_id, u]));

  const users: AdminUserUsageRow[] = Array.from(allUserIds)
    .map((userId) => {
      const u = usageById.get(userId);
      const r = userRangeStats.get(userId);
      return {
        userId,
        name: profilesById.get(userId) ?? null,
        email: emailsById.get(userId) ?? null,
        totalGenerations: u?.total_generations ?? 0,
        totalOutfitsGenerated: u?.total_outfits_generated ?? 0,
        geminiGenerations: u?.gemini_generations ?? 0,
        fallbackGenerations: u?.fallback_generations ?? 0,
        lastOccasion: u?.last_occasion ?? null,
        lastGeneratedAt: u?.last_generated_at ?? null,
        geminiCallsInRange: r?.calls ?? 0,
        tokensInRange: r?.tokens ?? 0,
      };
    })
    .sort(
      (a, b) =>
        b.totalGenerations - a.totalGenerations ||
        b.geminiCallsInRange - a.geminiCallsInRange
    );

  const totalOutfitGenerationsAllTime = usages.reduce(
    (sum, u) => sum + u.total_generations,
    0
  );
  const totalOutfitsGeneratedAllTime = usages.reduce(
    (sum, u) => sum + u.total_outfits_generated,
    0
  );

  const recentCalls: AdminRecentGeminiCall[] = logs.slice(0, 30).map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    userId: row.user_id,
    userEmail: row.user_id ? (emailsById.get(row.user_id) ?? null) : null,
    operation: row.operation,
    model: row.model,
    status: row.status as GeminiUsageStatus,
    promptTokens: row.prompt_tokens,
    outputTokens: row.output_tokens,
    totalTokens: row.total_tokens,
    latencyMs: row.latency_ms,
    errorCode: row.error_code,
  }));

  return {
    range,
    generatedAt,
    supabaseAdminConfigured: true,
    migrationMissing: false,
    summary: {
      totalGeminiCalls: liveCalls,
      successfulCalls,
      errorCalls,
      fallbackCalls,
      cacheHits,
      successRatePct,
      promptTokens,
      outputTokens,
      totalTokens,
      avgLatencyMs,
      estimatedCostUsd: estimateGeminiCostUsd(promptTokens, outputTokens),
      totalOutfitGenerationsAllTime,
      totalOutfitsGeneratedAllTime,
      activeUsersWithGenerations: usages.filter((u) => u.total_generations > 0)
        .length,
    },
    dailySeries,
    byOperation,
    users,
    recentCalls,
  };
}
