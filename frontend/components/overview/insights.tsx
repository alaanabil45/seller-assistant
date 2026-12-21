"use client";

import Link from "next/link";
import { ArrowRight, Lightbulb } from "lucide-react";
import { Tile } from "@/components/ui/tile";
import { buildSeries, pctChange, sumSeries, weekdayStats } from "@/lib/analytics";
import type { DailySalesPoint, TopProduct } from "@/lib/api/types";
import { formatDate, formatMoney } from "@/lib/format";

interface Insight {
  title: string;
  why: string;
  href?: string;
  linkLabel?: string;
}

interface InsightsProps {
  daily: DailySalesPoint[];
  /** null means "all data": changes then compare the latest 30 days */
  days: number | null;
  topProducts: TopProduct[];
  top5Share: number | null;
}

function change(name: string, value: number, length: number) {
  const word = value >= 0 ? "up" : "down";
  return `${name} ${word} ${Math.abs(value).toFixed(1)}% in the latest ${length} days of data`;
}

function buildInsights({ daily, days, topProducts, top5Share }: InsightsProps) {
  const items: Insight[] = [];
  const recent = buildSeries(daily, days ?? 30);

  if (recent.hasPrevious) {
    const sums = sumSeries(recent.points);
    const length = recent.points.length;
    const revenue = pctChange(sums.revenue, sums.prevRevenue);
    const units = pctChange(sums.units, sums.prevUnits);
    if (revenue !== null) {
      items.push({
        title: change("Revenue is", revenue, length),
        why: `${formatMoney(sums.revenue)} against ${formatMoney(sums.prevRevenue)} in the period before. Check whether this matches your stock and marketing plans.`,
        href: "/reports",
        linkLabel: "Open reports",
      });
    }
    if (units !== null) {
      items.push({
        title: change("Units sold are", units, length),
        why: "A shift in units changes how quickly your stock runs out.",
        href: "/products",
        linkLabel: "Review products",
      });
    }
  }

  const best = topProducts[0];
  if (best && top5Share !== null) {
    items.push({
      title: `5 best sellers bring in ${Math.round(top5Share * 100)}% of all revenue`,
      why: `Running out of one of them costs more than usual. ${best.stock_code} sells the most units.`,
      href: `/products/${encodeURIComponent(best.stock_code)}`,
      linkLabel: `Open ${best.stock_code}`,
    });
  }

  const view = buildSeries(daily, days).points;
  const selling = view.filter((p) => p.revenue > 0).sort((a, b) => a.revenue - b.revenue);
  if (selling.length >= 14) {
    const median = selling[Math.floor(selling.length / 2)].revenue;
    const peak = selling[selling.length - 1];
    if (peak.revenue >= median * 2) {
      items.push({
        title: `${formatDate(peak.date)} was ${(peak.revenue / median).toFixed(1)} times a typical selling day`,
        why: "Find out what drove it, such as a bulk order or a promotion, before planning around it.",
      });
    }
  }

  const weekday = weekdayStats(view);
  if (weekday) {
    items.push({
      title: `${weekday.best.day} is your strongest weekday`,
      why: `It averages ${formatMoney(weekday.best.avg)} a day, against ${formatMoney(weekday.worst.avg)} on ${weekday.worst.day}. Time restocks and offers with this in mind.`,
    });
  }

  return items;
}

function InsightLink({ item }: { item: Insight }) {
  if (!item.href) return null;
  return (
    <Link
      href={item.href}
      className="group inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
    >
      {item.linkLabel}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
    </Link>
  );
}

export function Insights(props: InsightsProps) {
  const [lead, ...rest] = buildInsights(props);

  return (
    <Tile className="space-y-5 p-6">
      <h2 className="flex items-center gap-3 font-display text-2xl font-medium text-deep">
        <Lightbulb className="size-6 text-coral" aria-hidden />
        What your data says
      </h2>

      {!lead ? (
        <p className="rounded-xl bg-ice p-5 text-sm text-ink-muted">
          Not enough data for observations yet. Upload at least 14 days of sales, or
          60 days to compare one month with the next.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="flex flex-col justify-between gap-6 rounded-2xl bg-gold-soft p-6 text-deep lg:col-span-2">
            <p className="font-display text-3xl font-medium leading-tight">{lead.title}</p>
            <div className="space-y-3">
              <p className="text-sm">{lead.why}</p>
              <InsightLink item={lead} />
            </div>
          </div>
          <ul className="divide-y divide-line lg:col-span-3">
            {rest.map((item) => (
              <li key={item.title} className="space-y-1 py-4 text-deep first:pt-0 last:pb-0">
                <p className="font-display text-lg font-medium">{item.title}</p>
                <p className="text-sm text-ink-muted">{item.why}</p>
                <InsightLink item={item} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Tile>
  );
}
