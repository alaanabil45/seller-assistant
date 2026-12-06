"use client";

import {
  CalendarDays,
  Lightbulb,
  Receipt,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { IconChip, type ChipTone } from "@/components/ui/icon-chip";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { Tile } from "@/components/ui/tile";
import { peakDay, weekdayStats, type SeriesPoint } from "@/lib/analytics";
import type { TopProduct } from "@/lib/api/types";
import {
  formatDate,
  formatMoney,
  formatMoneyPrecise,
  formatNumber,
} from "@/lib/format";

interface Item {
  key: string;
  icon: LucideIcon;
  tone: ChipTone;
  kicker: string;
  headline: string;
  text: string;
  mono?: boolean;
}

interface InsightsProps {
  points: SeriesPoint[];
  revenue: number;
  orders: number;
  periodWord: string;
  bestSeller: TopProduct | null;
  totalUnits: number;
}

export function Insights({
  points,
  revenue,
  orders,
  periodWord,
  bestSeller,
  totalUnits,
}: InsightsProps) {
  const items: Item[] = [];

  if (bestSeller) {
    const share =
      totalUnits > 0
        ? ` (${((bestSeller.total_quantity / totalUnits) * 100).toFixed(1)}% of all units)`
        : "";
    items.push({
      key: "best",
      icon: Trophy,
      tone: "gold",
      kicker: "Best seller, all time",
      headline: bestSeller.stock_code,
      mono: true,
      text: `${formatNumber(bestSeller.total_quantity)} units sold${share}, bringing in ${formatMoney(bestSeller.total_revenue)}.`,
    });
  }

  const weekday = weekdayStats(points);
  if (weekday) {
    items.push({
      key: "weekday",
      icon: CalendarDays,
      tone: "peri",
      kicker: `Strongest weekday, ${periodWord}`,
      headline: weekday.best.day,
      text: `Averages ${formatMoney(weekday.best.avg)} a day, compared with ${formatMoney(weekday.worst.avg)} on ${weekday.worst.day}.`,
    });
  }

  const peak = peakDay(points);
  if (peak) {
    items.push({
      key: "peak",
      icon: TrendingUp,
      tone: "coral",
      kicker: `Peak day, ${periodWord}`,
      headline: formatDate(peak.date),
      text: `${formatMoney(peak.revenue)} in revenue from ${formatNumber(peak.orders)} orders.`,
    });
  }

  if (orders > 0) {
    items.push({
      key: "aov",
      icon: Receipt,
      tone: "blush",
      kicker: `Average order value, ${periodWord}`,
      headline: formatMoneyPrecise(revenue / orders),
      text: `${formatMoney(revenue)} across ${formatNumber(orders)} orders.`,
    });
  }

  if (items.length === 0) return null;

  return (
    <Tile className="space-y-5 p-6">
      <div className="flex items-center gap-3">
        <IconChip icon={Lightbulb} tone="deep" size="sm" />
        <div>
          <p className="font-display text-xl font-medium text-deep">
            What your data says
          </p>
          <p className="text-sm text-ink-muted">
            Calculated from your sales, nothing estimated.
          </p>
        </div>
      </div>

      <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item, index) => (
          <StaggerItem key={item.key}>
            <div className="flex h-full flex-col gap-3 rounded-xl bg-ice p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-medium text-peri">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <IconChip icon={item.icon} tone={item.tone} size="sm" />
              </div>
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                  {item.kicker}
                </p>
                <p
                  className={`text-xl font-medium text-deep ${
                    item.mono ? "font-mono" : "font-display"
                  }`}
                >
                  {item.headline}
                </p>
                <p className="text-sm text-ink-muted">{item.text}</p>
              </div>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </Tile>
  );
}