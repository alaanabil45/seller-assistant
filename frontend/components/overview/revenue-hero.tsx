"use client";

import { useId } from "react";
import { ArrowDownRight, ArrowUpRight, Receipt } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CountUp } from "@/components/ui/count-up";
import { DarkPanel } from "@/components/ui/dark-panel";
import { IconChip } from "@/components/ui/icon-chip";
import type { SeriesPoint } from "@/lib/analytics";
import { CHART } from "@/lib/chart-colors";
import {
  formatDate,
  formatMoney,
  formatMoneyCompact,
  formatNumber,
  formatShortDate,
} from "@/lib/format";

const monthYear = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "2-digit",
  timeZone: "UTC",
});

function tickLabel(value: string, long: boolean) {
  return long
    ? monthYear.format(new Date(`${value}T00:00:00Z`))
    : formatShortDate(value);
}

interface TooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: SeriesPoint }>;
}

function HeroTooltip({ active, payload }: TooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="tile bg-white px-3 py-2 text-sm text-ink">
      <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
        {formatDate(point.date)}
      </p>
      <p className="font-display text-lg font-medium text-deep">
        {formatMoney(point.revenue)}
      </p>
      <p className="text-xs text-ink-muted">
        {formatNumber(point.orders)} orders · {formatNumber(point.units)} units
      </p>
      {point.prevRevenue !== undefined && (
        <p className="mt-1 border-t border-line pt-1 text-xs text-ink-muted">
          Previous period: {formatMoney(point.prevRevenue)}
        </p>
      )}
    </div>
  );
}

interface RevenueHeroProps {
  points: SeriesPoint[];
  hasPrevious: boolean;
  revenue: number;
  delta: number | null;
  periodWord: string;
  caption: string;
}

export function RevenueHero({
  points,
  hasPrevious,
  revenue,
  delta,
  periodWord,
  caption,
}: RevenueHeroProps) {
  const gradientId = useId().replace(/:/g, "");
  const longRange = points.length > 120;
  const hasDelta = typeof delta === "number" && Number.isFinite(delta);
  const up = hasDelta && (delta as number) >= 0;

  return (
    <DarkPanel className="flex h-full flex-col gap-6 p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-peri">
            <span className="size-1.5 rounded-full bg-gold" aria-hidden />
            Revenue · {periodWord}
          </p>
          <p className="font-display text-5xl font-medium tracking-tight sm:text-6xl">
            <CountUp value={revenue} format={formatMoney} duration={1.4} />
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm text-peri">
            {hasDelta && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  up ? "bg-gold/20 text-gold" : "bg-coral/25 text-coral"
                }`}
              >
                {up ? (
                  <ArrowUpRight className="size-3.5" aria-hidden />
                ) : (
                  <ArrowDownRight className="size-3.5" aria-hidden />
                )}
                {up ? "+" : ""}
                {(delta as number).toFixed(1)}%
              </span>
            )}
            <span>{caption}</span>
          </div>
        </div>
        <IconChip icon={Receipt} tone="gold" />
      </div>

      <div className="flex flex-wrap gap-5 text-xs text-peri">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-6 rounded-full bg-gold" aria-hidden />
          This period
        </span>
        {hasPrevious && (
          <span className="flex items-center gap-2">
            <span
              className="h-0 w-6 border-t-2 border-dashed border-peri"
              aria-hidden
            />
            Previous period
          </span>
        )}
      </div>

      <div className="h-64 sm:h-80 [&_.recharts-area-curve]:[filter:drop-shadow(0_0_6px_rgba(255,179,77,0.55))]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            key={`${points[0]?.date}-${points.length}`}
            data={points}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART.gold} stopOpacity={0.45} />
                <stop offset="100%" stopColor={CHART.gold} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="rgba(255,255,255,0.09)"
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => tickLabel(value, longRange)}
              tick={{ fill: CHART.peri, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              minTickGap={48}
              interval="preserveStartEnd"
            />
            <YAxis
              tickFormatter={(value: number) => formatMoneyCompact(value)}
              tick={{ fill: CHART.peri, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={64}
            />
            <Tooltip
              content={<HeroTooltip />}
              cursor={{ stroke: "rgba(255,255,255,0.25)" }}
            />
            {hasPrevious && (
              <Line
                type="monotone"
                dataKey="prevRevenue"
                stroke={CHART.peri}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                activeDot={false}
                animationDuration={900}
              />
            )}
            <Area
              type="monotone"
              dataKey="revenue"
              stroke={CHART.gold}
              strokeWidth={3}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 6, fill: "#ffffff", stroke: CHART.gold, strokeWidth: 3 }}
              animationDuration={1000}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </DarkPanel>
  );
}