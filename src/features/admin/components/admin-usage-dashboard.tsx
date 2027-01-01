"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Clock,
  Cpu,
  LogOut,
  RefreshCw,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { StyloWordmark } from "@/components/shared/stylo-wordmark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  AdminUsageDashboardReport,
  GeminiUsageStatus,
  UsageRange,
} from "@/lib/usage/tracker";

const RANGES: { id: UsageRange; label: string }[] = [
  { id: "24h", label: "Last 24h" },
  { id: "7d", label: "Last 7d" },
  { id: "30d", label: "Last 30d" },
  { id: "all", label: "All time" },
];

const OPERATION_LABELS: Record<string, string> = {
  outfit_recommendation: "Outfit Generation",
  stylo_chat: "Stylo AI Chat",
  clothing_analysis: "Clothing Image Analysis",
  style_dna_questionnaire: "Style DNA Analysis",
  outfit_rescue: "Outfit Rescue",
  outfit_reality_check: "Outfit Reality Check",
  smart_buy_reasoning: "Smart Buy Advisor",
  affiliate_missing_products: "Complementary Products",
};

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function StatusBadge({ status }: { status: GeminiUsageStatus }) {
  const styles: Record<GeminiUsageStatus, string> = {
    ok: "border-[#b7d6c0] bg-[#edf7f0] text-[#1e5a33]",
    cache_hit: "border-[#d8cbbd] bg-[#f7f2eb] text-[#6b482e]",
    fallback: "border-[#e6cfa8] bg-[#fdf6e8] text-[#855415]",
    error: "border-[#e5b5ae] bg-[#fff2f0] text-[#9b2319]",
  };
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${styles[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

export function AdminUsageDashboard({
  initialReport,
  adminUsername,
}: {
  initialReport: AdminUsageDashboardReport;
  adminUsername: string;
}) {
  const router = useRouter();
  const [report, setReport] =
    useState<AdminUsageDashboardReport>(initialReport);
  const [range, setRange] = useState<UsageRange>(initialReport.range);
  const [loading, setLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");

  async function fetchRange(nextRange: UsageRange) {
    setRange(nextRange);
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/usage?range=${nextRange}`, {
        cache: "no-store",
      });
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const parsed = (await response.json()) as {
        ok?: boolean;
        data?: AdminUsageDashboardReport;
        error?: string;
      };
      if (!response.ok || !parsed.ok || !parsed.data) {
        setError(parsed.error ?? "Failed to refresh usage metrics.");
        return;
      }
      setReport(parsed.data);
    } catch {
      setError("Network error while loading admin usage data.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return report.users;
    return report.users.filter(
      (u) =>
        (u.name ?? "").toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q) ||
        u.userId.toLowerCase().includes(q)
    );
  }, [report.users, userSearch]);

  const maxDailyCalls = useMemo(() => {
    return Math.max(
      1,
      ...report.dailySeries.map((d) =>
        Math.max(d.geminiCalls, d.outfitGenerations)
      )
    );
  }, [report.dailySeries]);

  const { summary } = report;

  return (
    <div className="min-h-screen bg-[#faf7f2]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-20 border-b border-[#e5ddd4] bg-[#faf7f2]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <StyloWordmark sizeClassName="h-5" className="text-[#3b2112]" />
            <span className="h-5 w-px bg-[#dfd5ca]" aria-hidden="true" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a5b47]">
                Owner Admin Panel
              </p>
              <p className="text-sm font-medium text-[#26150c]">
                Gemini API &amp; Outfit Generation Usage
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden border border-[#e3d9ce] bg-white px-3 py-1.5 text-xs text-[#6b5a4e] sm:inline-flex">
              Signed in as <strong className="ml-1 text-[#26150c]">{adminUsername}</strong>
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => void fetchRange(range)}
              className="border-[#d6cbc0] bg-white text-xs text-[#3b2112]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Refresh
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="border-[#e2b4ab] bg-white text-xs text-[#8a241c] hover:bg-[#fff5f3]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">
        {/* Controls Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl font-medium tracking-tight text-[#26150c]">
              Gemini API Usage Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#6b5a4e]">
              Live server-side telemetry for Gemini requests, token consumption,
              and per-user outfit generations.
            </p>
          </div>

          <div className="inline-flex border border-[#dfd5ca] bg-white p-1">
            {RANGES.map((item) => {
              const active = range === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={loading}
                  onClick={() => void fetchRange(item.id)}
                  className={`cursor-pointer px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#3b2112] text-white"
                      : "text-[#6b5a4e] hover:text-[#26150c]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Setup warnings if DB migration or service role key missing */}
        {!report.supabaseAdminConfigured ? (
          <div className="border border-[#e2b4ab] bg-[#fff5f3] p-5 text-sm text-[#8a241c]">
            <p className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              SUPABASE_SERVICE_ROLE_KEY is missing
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              Add <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
              to your server environment variables so Stylo can write and read
              usage counters securely.
            </p>
          </div>
        ) : null}

        {report.migrationMissing ? (
          <div className="border border-[#e6cfa8] bg-[#fdf6e8] p-5 text-sm text-[#7a4b10]">
            <p className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              Database migration required
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              Run{" "}
              <code className="font-mono">
                supabase/migrations/20270101000001_create_usage_and_gemini_tracking.sql
              </code>{" "}
              in your Supabase SQL Editor to create{" "}
              <code className="font-mono">user_outfit_usage</code> and{" "}
              <code className="font-mono">gemini_usage_logs</code>.
            </p>
          </div>
        ) : null}

        {error ? (
          <div className="border border-[#e2b4ab] bg-[#fff5f3] px-4 py-3 text-xs text-[#8a241c]">
            {error}
          </div>
        ) : null}

        {/* 4 KPI Summary Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-[#e3d9ce] bg-white p-5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a5b47]">
              <span>Gemini API Calls</span>
              <Activity className="h-4 w-4 text-[#c85524]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-editorial text-3xl font-medium text-[#26150c]">
              {formatNumber(summary.totalGeminiCalls)}
            </p>
            <p className="mt-1.5 text-xs text-[#6b5a4e]">
              {summary.successRatePct}% success · {formatNumber(summary.errorCalls)}{" "}
              errors · {formatNumber(summary.cacheHits)} cache hits
            </p>
          </div>

          <div className="border border-[#e3d9ce] bg-white p-5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a5b47]">
              <span>Tokens Consumed</span>
              <Cpu className="h-4 w-4 text-[#4e7a5b]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-editorial text-3xl font-medium text-[#26150c]">
              {formatNumber(summary.totalTokens)}
            </p>
            <p className="mt-1.5 text-xs text-[#6b5a4e]">
              In: {formatNumber(summary.promptTokens)} · Out:{" "}
              {formatNumber(summary.outputTokens)} · Est. $
              {summary.estimatedCostUsd.toFixed(4)}
            </p>
          </div>

          <div className="border border-[#e3d9ce] bg-white p-5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a5b47]">
              <span>Outfit Generations</span>
              <Sparkles className="h-4 w-4 text-[#d49442]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-editorial text-3xl font-medium text-[#26150c]">
              {formatNumber(summary.totalOutfitGenerationsAllTime)}
            </p>
            <p className="mt-1.5 text-xs text-[#6b5a4e]">
              {formatNumber(summary.totalOutfitsGeneratedAllTime)} total outfits
              across {formatNumber(summary.activeUsersWithGenerations)} users
            </p>
          </div>

          <div className="border border-[#e3d9ce] bg-white p-5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a5b47]">
              <span>Avg Latency</span>
              <Clock className="h-4 w-4 text-[#a82438]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-editorial text-3xl font-medium text-[#26150c]">
              {summary.avgLatencyMs > 0
                ? `${formatNumber(summary.avgLatencyMs)} ms`
                : "—"}
            </p>
            <p className="mt-1.5 text-xs text-[#6b5a4e]">
              {formatNumber(summary.fallbackCalls)} fallback runs in range
            </p>
          </div>
        </section>

        {/* Daily Activity Bar Chart */}
        <section className="border border-[#e3d9ce] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-xl font-medium text-[#26150c]">
                Daily Gemini Activity
              </h2>
              <p className="text-xs text-[#6b5a4e]">
                Live Gemini API calls vs outfit generation calls per day.
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#6b5a4e]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-[#3b2112]" />
                Gemini calls
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-[#c85524]" />
                Outfit generations
              </span>
            </div>
          </div>

          {report.dailySeries.length === 0 ? (
            <p className="mt-6 border border-dashed border-[#dfd5ca] bg-[#faf7f2] py-10 text-center text-xs text-[#6b5a4e]">
              No Gemini API calls recorded in this time window yet.
            </p>
          ) : (
            <div className="mt-6 flex items-end gap-2 overflow-x-auto pb-2 pt-4">
              {report.dailySeries.map((day) => {
                const callsHeight = Math.max(
                  6,
                  Math.round((day.geminiCalls / maxDailyCalls) * 140)
                );
                const outfitHeight = Math.max(
                  day.outfitGenerations > 0 ? 6 : 0,
                  Math.round((day.outfitGenerations / maxDailyCalls) * 140)
                );
                return (
                  <div
                    key={day.date}
                    className="flex min-w-[44px] flex-1 flex-col items-center gap-2"
                    title={`${day.date}: ${day.geminiCalls} Gemini calls, ${day.outfitGenerations} outfit gens, ${formatNumber(day.tokens)} tokens`}
                  >
                    <div className="flex h-[148px] items-end gap-1">
                      <div
                        className="w-3.5 bg-[#3b2112] transition-all"
                        style={{ height: `${callsHeight}px` }}
                      />
                      <div
                        className="w-3.5 bg-[#c85524] transition-all"
                        style={{ height: `${outfitHeight}px` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-[#6b5a4e]">
                      {day.date.slice(5)}
                    </span>
                    <span className="text-[10px] text-[#8d796a]">
                      {day.geminiCalls}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Per-User Outfit Generation Counter Table */}
        <section className="border border-[#e3d9ce] bg-white p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 font-editorial text-xl font-medium text-[#26150c]">
                <Users className="h-4 w-4 text-[#7a5b47]" aria-hidden="true" />
                Per-User Outfit Generation Counter
              </h2>
              <p className="text-xs text-[#6b5a4e]">
                Exact server-side count of outfit generations performed by each
                user, paired with their Gemini usage in the selected window.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8d796a]"
                aria-hidden="true"
              />
              <Input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Filter by name, email, ID…"
                className="h-9 border-[#d6cbc0] pl-8 text-xs"
              />
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e5ddd4] text-[10px] uppercase tracking-[0.14em] text-[#7a5b47]">
                  <th className="py-2.5 pr-4 font-semibold">User</th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Outfit Generations
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Outfits Created
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    AI / Fallback
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Gemini Calls ({range})
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Tokens ({range})
                  </th>
                  <th className="px-3 py-2.5 font-semibold">Last Occasion</th>
                  <th className="py-2.5 pl-3 text-right font-semibold">
                    Last Generated
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe8e0]">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-8 text-center text-xs text-[#6b5a4e]"
                    >
                      No user outfit generations recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((row) => (
                    <tr key={row.userId} className="hover:bg-[#faf7f2]">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#26150c]">
                          {row.name || row.email || "Unknown user"}
                        </p>
                        <p className="font-mono text-[11px] text-[#8d796a]">
                          {row.email ?? row.userId}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-[#3b2112]">
                        {formatNumber(row.totalGenerations)}
                      </td>
                      <td className="px-3 py-3 text-right text-[#4b382b]">
                        {formatNumber(row.totalOutfitsGenerated)}
                      </td>
                      <td className="px-3 py-3 text-right text-[#6b5a4e]">
                        {formatNumber(row.geminiGenerations)} /{" "}
                        {formatNumber(row.fallbackGenerations)}
                      </td>
                      <td className="px-3 py-3 text-right text-[#4b382b]">
                        {formatNumber(row.geminiCallsInRange)}
                      </td>
                      <td className="px-3 py-3 text-right text-[#4b382b]">
                        {formatNumber(row.tokensInRange)}
                      </td>
                      <td className="px-3 py-3 capitalize text-[#6b5a4e]">
                        {row.lastOccasion
                          ? row.lastOccasion.replaceAll("_", " ")
                          : "—"}
                      </td>
                      <td className="py-3 pl-3 text-right text-[#6b5a4e]">
                        {formatDateTime(row.lastGeneratedAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Usage by Operation */}
        <section className="border border-[#e3d9ce] bg-white p-6">
          <h2 className="font-editorial text-xl font-medium text-[#26150c]">
            Gemini Usage by Feature
          </h2>
          <p className="text-xs text-[#6b5a4e]">
            Breakdown of calls, token consumption, cache hits, and average
            latency per Gemini operation.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e5ddd4] text-[10px] uppercase tracking-[0.14em] text-[#7a5b47]">
                  <th className="py-2.5 pr-4 font-semibold">Feature</th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Total Events
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">OK</th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Cache Hits
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Errors
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Prompt Tokens
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Output Tokens
                  </th>
                  <th className="py-2.5 pl-3 text-right font-semibold">
                    Avg Latency
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe8e0]">
                {report.byOperation.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-8 text-center text-xs text-[#6b5a4e]"
                    >
                      No Gemini operations logged in this range yet.
                    </td>
                  </tr>
                ) : (
                  report.byOperation.map((op) => (
                    <tr key={op.operation} className="hover:bg-[#faf7f2]">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#26150c]">
                          {OPERATION_LABELS[op.operation] ?? op.operation}
                        </p>
                        <p className="font-mono text-[10px] text-[#8d796a]">
                          {op.operation}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-[#26150c]">
                        {formatNumber(op.totalCalls)}
                      </td>
                      <td className="px-3 py-3 text-right text-[#1e5a33]">
                        {formatNumber(op.okCalls)}
                      </td>
                      <td className="px-3 py-3 text-right text-[#6b482e]">
                        {formatNumber(op.cacheHits)}
                      </td>
                      <td className="px-3 py-3 text-right text-[#9b2319]">
                        {formatNumber(op.errorCalls)}
                      </td>
                      <td className="px-3 py-3 text-right text-[#4b382b]">
                        {formatNumber(op.promptTokens)}
                      </td>
                      <td className="px-3 py-3 text-right text-[#4b382b]">
                        {formatNumber(op.outputTokens)}
                      </td>
                      <td className="py-3 pl-3 text-right text-[#6b5a4e]">
                        {op.avgLatencyMs > 0
                          ? `${formatNumber(op.avgLatencyMs)} ms`
                          : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Gemini API Calls */}
        <section className="border border-[#e3d9ce] bg-white p-6">
          <h2 className="font-editorial text-xl font-medium text-[#26150c]">
            Recent Gemini API Calls
          </h2>
          <p className="text-xs text-[#6b5a4e]">
            Latest 30 server-side events (prompts and private images are never
            stored).
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e5ddd4] text-[10px] uppercase tracking-[0.14em] text-[#7a5b47]">
                  <th className="py-2.5 pr-4 font-semibold">Time</th>
                  <th className="px-3 py-2.5 font-semibold">Feature</th>
                  <th className="px-3 py-2.5 font-semibold">Model</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">User</th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Tokens
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    Latency
                  </th>
                  <th className="py-2.5 pl-3 font-semibold">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe8e0]">
                {report.recentCalls.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-8 text-center text-xs text-[#6b5a4e]"
                    >
                      No recent calls recorded yet.
                    </td>
                  </tr>
                ) : (
                  report.recentCalls.map((call) => (
                    <tr key={call.id} className="hover:bg-[#faf7f2]">
                      <td className="whitespace-nowrap py-2.5 pr-4 text-[#6b5a4e]">
                        {formatDateTime(call.createdAt)}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-[#26150c]">
                        {OPERATION_LABELS[call.operation] ?? call.operation}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[#6b5a4e]">
                        {call.model}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge status={call.status} />
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[#6b5a4e]">
                        {call.userEmail ??
                          (call.userId ? `${call.userId.slice(0, 8)}…` : "—")}
                      </td>
                      <td className="px-3 py-2.5 text-right text-[#4b382b]">
                        {formatNumber(call.totalTokens)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-[#6b5a4e]">
                        {call.latencyMs > 0 ? `${call.latencyMs} ms` : "—"}
                      </td>
                      <td className="py-2.5 pl-3 font-mono text-[11px] text-[#9b2319]">
                        {call.errorCode ?? "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <p className="pb-6 text-[11px] text-[#8d796a]">
          Updated {formatDateTime(report.generatedAt)} · Cost figure is an
          approximate Gemini 2.5 Flash token estimate and not an official Google
          Cloud billing invoice.
        </p>
      </main>
    </div>
  );
}
