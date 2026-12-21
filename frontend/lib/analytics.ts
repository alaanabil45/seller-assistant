import type { DailySalesPoint } from "./api/types";

const DAY_MS = 86_400_000;
const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export interface SeriesPoint {
  date: string;
  revenue: number;
  orders: number;
  units: number;
  /** Same day offset in the previous period (only when the period can be compared) */
  prevRevenue?: number;
  prevOrders?: number;
  prevUnits?: number;
}

function toUtc(date: string) {
  const [y, m, d] = date.slice(0, 10).split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function isoDay(time: number) {
  return new Date(time).toISOString().slice(0, 10);
}

/**
 * One point per calendar day ending at the last day with sales.
 * Days without sales count as zero. `days = null` means all data.
 * hasPrevious is true only when the data fully covers the previous period.
 */
export function buildSeries(
  daily: DailySalesPoint[],
  days: number | null,
): { points: SeriesPoint[]; hasPrevious: boolean } {
  if (daily.length === 0) return { points: [], hasPrevious: false };

  const byDay = new Map(daily.map((p) => [p.date.slice(0, 10), p]));
  const first = toUtc(daily[0].date);
  const end = toUtc(daily[daily.length - 1].date);
  const span = Math.round((end - first) / DAY_MS) + 1;
  const length = days === null ? span : Math.min(days, span);
  const start = end - (length - 1) * DAY_MS;
  const hasPrevious = days !== null && first <= start - length * DAY_MS;

  const points: SeriesPoint[] = [];
  for (let i = 0; i < length; i++) {
    const time = start + i * DAY_MS;
    const current = byDay.get(isoDay(time));
    const point: SeriesPoint = {
      date: isoDay(time),
      revenue: current?.total_revenue ?? 0,
      orders: current?.total_orders ?? 0,
      units: current?.total_quantity ?? 0,
    };
    if (hasPrevious) {
      const prev = byDay.get(isoDay(time - length * DAY_MS));
      point.prevRevenue = prev?.total_revenue ?? 0;
      point.prevOrders = prev?.total_orders ?? 0;
      point.prevUnits = prev?.total_quantity ?? 0;
    }
    points.push(point);
  }

  return { points, hasPrevious };
}

export function sumSeries(points: SeriesPoint[]) {
  return points.reduce(
    (acc, p) => ({
      revenue: acc.revenue + p.revenue,
      orders: acc.orders + p.orders,
      units: acc.units + p.units,
      prevRevenue: acc.prevRevenue + (p.prevRevenue ?? 0),
      prevOrders: acc.prevOrders + (p.prevOrders ?? 0),
      prevUnits: acc.prevUnits + (p.prevUnits ?? 0),
    }),
    { revenue: 0, orders: 0, units: 0, prevRevenue: 0, prevOrders: 0, prevUnits: 0 },
  );
}

/** Percent change, or null when there is nothing to compare against */
export function pctChange(current: number, previous: number): number | null {
  return previous > 0 ? ((current - previous) / previous) * 100 : null;
}

/** Average daily revenue for each weekday, Monday first (needs 14+ days) */
export function weekdayRows(points: SeriesPoint[]) {
  if (points.length < 14) return null;

  const sums = Array<number>(7).fill(0);
  const counts = Array<number>(7).fill(0);
  for (const p of points) {
    const day = new Date(`${p.date}T00:00:00Z`).getUTCDay();
    sums[day] += p.revenue;
    counts[day] += 1;
  }

  // Monday first: indexes 1..6 then Sunday (0)
  return [1, 2, 3, 4, 5, 6, 0]
    .map((i) => ({ day: WEEKDAYS[i], avg: sums[i] / (counts[i] || 1), count: counts[i] }))
    .filter((row) => row.count > 0);
}

/** Strongest and weakest weekday by average daily revenue (needs 14+ days) */
export function weekdayStats(points: SeriesPoint[]) {
  const rows = weekdayRows(points);
  if (!rows || rows.length < 2) return null;

  const best = rows.reduce((a, b) => (b.avg > a.avg ? b : a));
  const worst = rows.reduce((a, b) => (b.avg < a.avg ? b : a));
  return { best, worst };
}

/** The day with the highest revenue, or null when there were no sales */
export function peakDay(points: SeriesPoint[]) {
  if (points.length === 0) return null;
  const peak = points.reduce((a, b) => (b.revenue > a.revenue ? b : a));
  return peak.revenue > 0 ? peak : null;
}