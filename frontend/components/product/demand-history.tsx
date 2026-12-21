"use client";

import { TOOLTIP_PROPS } from "@/components/charts/tooltip-style";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Tile } from "@/components/ui/tile";
import type { ProductDemand } from "@/lib/api/types";
import { CHART } from "@/lib/chart-colors";
import { formatDate, formatNumber, formatShortDate } from "@/lib/format";

const WINDOWS = [["30D", 30], ["90D", 90], ["All", 0]] as const;

export function DemandHistory({ demand }: { demand: ProductDemand }) {
  const [days, setDays] = useState<number>(90);
  const data = demand.daily_demand.slice(-days); // slice(-0) keeps everything
  const recent = demand.last_30_calendar_days_average;
  const usual = demand.average_daily_demand;

  const insights = [
    usual > 0 && {
      title: `Recent demand is ${recent >= usual ? "above" : "below"} its usual level`,
      text: `${formatNumber(recent)} units a day in the last 30 days, against ${formatNumber(usual)} overall.`,
    },
    demand.calendar_days > 0 && {
      title: `Sells on ${Math.round((demand.active_days / demand.calendar_days) * 100)}% of days`,
      text: `${formatNumber(demand.zero_sales_days)} of ${formatNumber(demand.calendar_days)} days had no sales.`,
    },
    usual > 0 && {
      title: `Busiest day: ${formatNumber(demand.max_daily_demand)} units`,
      text: `That is ${(demand.max_daily_demand / usual).toFixed(1)} times the daily average.`,
    },
  ].filter((item) => !!item);

  return (
    <Tile accent="blush" className="space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-medium text-deep">Historical demand</h2>
        <div className="flex gap-1 rounded-xl bg-ice p-1">
          {WINDOWS.map(([label, value]) => (
            <button
              key={label}
              type="button"
              aria-pressed={days === value}
              onClick={() => setDays(value)}
              className={`rounded-lg px-3 py-1.5 text-sm transition active:scale-95 ${days === value ? "bg-deep text-white" : "text-ink-muted hover:text-deep"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={CHART.grid} />
            <XAxis dataKey="date" tickFormatter={(v: string) => formatShortDate(v)} tick={{ fill: CHART.axis, fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={48} />
            <YAxis width={44} tick={{ fill: CHART.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip {...TOOLTIP_PROPS}
              labelFormatter={(v) => formatDate(String(v))}
              formatter={(v) => [formatNumber(Number(v)), "Units sold"]}
            />
            <Area dataKey="quantity" type="monotone" stroke={CHART.deep} strokeWidth={2} fill={CHART.peri} fillOpacity={0.25} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
        {insights.map((item) => (
          <li key={item.title}>
            <p className="font-medium text-deep">{item.title}</p>
            <p className="text-sm text-ink-muted">{item.text}</p>
          </li>
        ))}
      </ul>
    </Tile>
  );
}
