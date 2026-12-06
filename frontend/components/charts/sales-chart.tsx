"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { IconChip } from "@/components/ui/icon-chip";
import { Tile } from "@/components/ui/tile";
import type { DailySalesPoint } from "@/lib/api/types";
import {
  formatDate,
  formatMoney,
  formatMoneyCompact,
  formatNumber,
  formatShortDate,
} from "@/lib/format";

const COLORS = {
  coral: "#ff8066",
  grid: "#eadfce",
  axis: "#6b6d7c",
  ink: "#292b3a",
};

const DAY_MS = 86_400_000;

const RANGES = [
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "All", days: null },
] as const;

type RangeLabel = (typeof RANGES)[number]["label"];

function toUtc(date: string) {
  const [y, m, d] = date.slice(0, 10).split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: DailySalesPoint }>;
}

function ChartTooltip({ active, payload }: ChartTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="tile bg-white px-3 py-2 text-sm">
      <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
        {formatDate(point.date)}
      </p>
      <p className="font-display text-lg font-semibold">
        {formatMoney(point.total_revenue)}
      </p>
      <p className="text-xs text-ink-muted">
        {formatNumber(point.total_orders)} orders ·{" "}
        {formatNumber(point.total_quantity)} units
      </p>
    </div>
  );
}

export function SalesChart({ data }: { data: DailySalesPoint[] }) {
  const [rangeLabel, setRangeLabel] = useState<RangeLabel>("All");
  const range = RANGES.find((r) => r.label === rangeLabel) ?? RANGES[2];

  const visible = useMemo(() => {
    if (range.days === null || data.length === 0) return data;
    const cutoff = toUtc(data[data.length - 1].date) - range.days * DAY_MS;
    return data.filter((point) => toUtc(point.date) >= cutoff);
  }, [data, range]);

  const totals = useMemo(
    () => ({
      revenue: visible.reduce((sum, p) => sum + p.total_revenue, 0),
      orders: visible.reduce((sum, p) => sum + p.total_orders, 0),
    }),
    [visible],
  );

  return (
    <Tile accent="coral" className="h-full space-y-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <IconChip icon={TrendingUp} tone="coral" size="sm" />
          <div>
            <p className="font-display text-xl font-semibold">Daily revenue</p>
            <p className="text-sm text-ink-muted">
              {formatMoney(totals.revenue)} from {formatNumber(totals.orders)}{" "}
              orders in this period
            </p>
          </div>
        </div>

        <div className="flex gap-1 rounded-[11px] bg-ink/5 p-1">
          {RANGES.map(({ label }) => {
            const active = label === rangeLabel;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => setRangeLabel(label)}
                className={`relative rounded-[8px] px-3 py-1 font-mono text-xs uppercase tracking-wider transition-colors ${
                  active ? "text-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="range-pill"
                    className="absolute inset-0 rounded-[8px] border border-line bg-white shadow-soft"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  />
                )}
                <span className="relative">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            key={rangeLabel}
            data={visible}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke={COLORS.grid}
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => formatShortDate(value)}
              tick={{ fill: COLORS.axis, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              minTickGap={48}
              interval="preserveStartEnd"
            />
            <YAxis
              tickFormatter={(value: number) => formatMoneyCompact(value)}
              tick={{ fill: COLORS.axis, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={64}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: COLORS.ink, strokeOpacity: 0.2 }}
            />
            <Area
              type="monotone"
              dataKey="total_revenue"
              stroke={COLORS.coral}
              strokeWidth={2.5}
              fill={COLORS.coral}
              fillOpacity={0.14}
              dot={false}
              activeDot={{
                r: 5,
                fill: "#ffffff",
                stroke: COLORS.coral,
                strokeWidth: 2,
              }}
              animationDuration={900}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Tile>
  );
}