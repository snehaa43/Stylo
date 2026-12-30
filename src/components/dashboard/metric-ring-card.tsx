import Link from "next/link";
import type { DashboardMetricCardData } from "@/features/dashboard/metrics";

interface MetricRingCardProps {
  metric: DashboardMetricCardData;
}

const SIZE = 96;
const STROKE = 8;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Clean circular radial progress card displaying a real measured Stylo metric.
 * Zero third-party chart JS; renders crisply on SSR and all screen densities.
 */
export function MetricRingCard({ metric }: MetricRingCardProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(metric.percentage)));
  const dashOffset = CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <Link
      href={metric.href}
      prefetch={false}
      aria-label={`${metric.label}: ${clamped} percent, ${metric.detail}`}
      className="group flex flex-col items-center justify-between rounded-none border border-border/85 bg-[#f7f3ee] px-4 py-5 text-center shadow-[0_10px_26px_-18px_rgba(38,21,12,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3b2112]/35 hover:bg-[#f4eee7] hover:shadow-[0_16px_32px_-18px_rgba(38,21,12,0.34)]"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-subheading">
        {metric.label}
      </p>

      <div className="relative my-3 flex h-24 w-24 items-center justify-center">
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="#e4dbd1"
            strokeWidth={STROKE}
          />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={metric.accentColor}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-500 ease-out"
          />
        </svg>
        <span className="absolute font-editorial text-2xl font-medium tracking-tight text-heading">
          {clamped}%
        </span>
      </div>

      <p className="line-clamp-1 text-xs text-content group-hover:text-foreground">
        {metric.detail}
      </p>
    </Link>
  );
}
