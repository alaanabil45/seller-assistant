"use client";

import { useMemo } from "react";
import {
  buildSeries,
  pctChange,
  sumSeries,
  type SeriesPoint,
} from "./analytics";
import { useDailySales, useSalesSummary, useTopProducts } from "./api/hooks";

export interface PeriodMetrics {
  points: SeriesPoint[];
  hasPrevious: boolean;
  /** Number of calendar days in the period */
  days: number;
  isAllTime: boolean;
  from: string;
  to: string;
  revenue: number;
  orders: number;
  units: number;
  revenueDelta: number | null;
  ordersDelta: number | null;
  unitsDelta: number | null;
  periodWord: string;
}

/** `days = null` means all data. Everything comes from the real endpoints. */
export function usePeriodMetrics(days: number | null, topLimit = 10) {
  const summary = useSalesSummary();
  const daily = useDailySales();
  const top = useTopProducts(topLimit);

  const metrics = useMemo<PeriodMetrics | null>(() => {
    const s = summary.data;
    const d = daily.data;
    if (!s || !d) return null;

    const series = buildSeries(d.daily_sales, days);
    if (series.points.length === 0) return null;

    const sums = sumSeries(series.points);
    const all = days === null;
    const n = series.points.length;

    return {
      points: series.points,
      hasPrevious: series.hasPrevious,
      days: n,
      isAllTime: all,
      from: series.points[0].date,
      to: series.points[n - 1].date,
      // "All" uses the exact totals from /sales/summary
      revenue: all ? s.total_revenue : sums.revenue,
      orders: all ? s.total_orders : sums.orders,
      units: all ? s.total_quantity : sums.units,
      revenueDelta: series.hasPrevious
        ? pctChange(sums.revenue, sums.prevRevenue)
        : null,
      ordersDelta: series.hasPrevious
        ? pctChange(sums.orders, sums.prevOrders)
        : null,
      unitsDelta: series.hasPrevious
        ? pctChange(sums.units, sums.prevUnits)
        : null,
      periodWord: all ? "all time" : `last ${n} days`,
    };
  }, [summary.data, daily.data, days]);

  return {
    summary: summary.data,
    top: top.data?.top_products,
    metrics,
    isPending: summary.isPending || daily.isPending || top.isPending,
    error: summary.error ?? daily.error ?? top.error ?? null,
    refetch: () => {
      summary.refetch();
      daily.refetch();
      top.refetch();
    },
  };
}