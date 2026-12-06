"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { FutureForecastPoint } from "@/lib/api/forecast-types";
import type { DemandPoint } from "@/lib/api/types";
import { CHART } from "@/lib/chart-colors";
import { formatDate, formatShortDate } from "@/lib/format";

const HISTORY_DAYS = 90;

interface Point {
  date: string;
  actual?: number;
  forecast?: number;
}

interface TooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: Point }>;
}

function ChartTooltip({ active, payload }: TooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  const isActual = point.actual !== undefined;
  const value = point.actual ?? point.forecast ?? 0;

  return (
    <div className="tile bg-white px-3 py-2 text-sm">
      <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
        {formatDate(point.date)}
      </p>
      <p className="font-display text-lg font-medium text-deep">
        {Math.round(value * 10) / 10} units
      </p>
      <p className="text-xs text-ink-muted">
        {isActual ? "Actual demand" : "Forecast"}
      </p>
    </div>
  );
}

interface DemandForecastChartProps {
  history: DemandPoint[];
  forecast: FutureForecastPoint[];
}

export function DemandForecastChart({
  history,
  forecast,
}: DemandForecastChartProps) {
  const { data, splitDate } = useMemo(() => {
    const points: Point[] = history
      .slice(-HISTORY_DAYS)
      .map((p) => ({ date: p.date, actual: p.quantity }));
    const last = points[points.length - 1];
    // Join the two lines at the last real day
    if (last && forecast.length > 0) last.forecast = last.actual;
    forecast.forEach((f) =>
      points.push({ date: f.date, forecast: f.predicted_quantity }),
    );
    return { data: points, splitDate: last?.date };
  }, [history, forecast]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-5 text-xs text-ink-muted">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-6 rounded-full bg-deep" aria-hidden />
          Actual demand (last {HISTORY_DAYS} days)
        </span>
        <span className="flex items-center gap-2">
          <span
            className="h-0 w-6 border-t-2 border-dashed border-coral"
            aria-hidden
          />
          Forecast (next {forecast.length} days)
        </span>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke={CHART.grid}
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => formatShortDate(value)}
              tick={{ fill: CHART.axis, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              minTickGap={48}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: CHART.axis, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: CHART.deep, strokeOpacity: 0.2 }}
            />
            {splitDate && (
              <ReferenceLine
                x={splitDate}
                stroke={CHART.axis}
                strokeDasharray="2 4"
              />
            )}
            <Line
              type="monotone"
              dataKey="actual"
              stroke={CHART.deep}
              strokeWidth={2}
              dot={false}
              animationDuration={900}
            />
            <Line
              type="monotone"
              dataKey="forecast"
              stroke={CHART.coral}
              strokeWidth={2.5}
              strokeDasharray="6 4"
              dot={false}
              animationDuration={900}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}