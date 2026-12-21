"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { Upload } from "lucide-react";
import { ForecastPreview } from "@/components/overview/forecast-preview";
import { Insights } from "@/components/overview/insights";
import { KpiStack } from "@/components/overview/kpi-stack";
import { RevenueHero } from "@/components/overview/revenue-hero";
import { TopProductsPanel } from "@/components/overview/top-products-panel";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import {
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui/state-views";
import { Tile } from "@/components/ui/tile";
import {
  useDailySales,
  useSalesSummary,
  useTopProducts,
} from "@/lib/api/hooks";
import { buildSeries, pctChange, sumSeries } from "@/lib/analytics";
import { formatDateRange } from "@/lib/format";
import { useRange } from "@/lib/range-context";

const subscribe = () => () => {};
function greetingNow() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export default function OverviewPage() {
  // The server cannot know the visitor's time of day, so it renders a neutral greeting
  const greeting = useSyncExternalStore(subscribe, greetingNow, () => "Welcome back");
  const range = useRange();
  const summary = useSalesSummary();
  const daily = useDailySales();
  const top = useTopProducts(5);

  const data = summary.data;

  const view = useMemo(() => {
    if (!data || !daily.data) return null;
    const series = buildSeries(daily.data.daily_sales, range.days);
    if (series.points.length === 0) return null;

    const sums = sumSeries(series.points);
    const all = range.days === null;
    const days = series.points.length;
    const first = series.points[0].date;
    const last = series.points[days - 1].date;

    const revenueDelta = series.hasPrevious
      ? pctChange(sums.revenue, sums.prevRevenue)
      : null;

    let caption = "Not enough earlier data to compare";
    if (all) caption = "Across all available sales";
    else if (series.hasPrevious)
      caption =
        revenueDelta !== null
          ? `vs previous ${days} days`
          : "No sales in the previous period";

    return {
      points: series.points,
      hasPrevious: series.hasPrevious,
      // "All" uses the exact totals from /sales/summary
      revenue: all ? data.total_revenue : sums.revenue,
      orders: all ? data.total_orders : sums.orders,
      units: all ? data.total_quantity : sums.units,
      revenueDelta,
      ordersDelta: series.hasPrevious
        ? pctChange(sums.orders, sums.prevOrders)
        : null,
      unitsDelta: series.hasPrevious
        ? pctChange(sums.units, sums.prevUnits)
        : null,
      deltaLabel: `vs previous ${days} days`,
      periodWord: all ? "all time" : `last ${days} days`,
      caption,
      rangeText: `Reporting period: ${formatDateRange(first, last)}`,
      ordersSeries: series.points.map((p) => p.orders),
      unitsSeries: series.points.map((p) => p.units),
    };
  }, [data, daily.data, range.days]);

  const topProducts = top.data?.top_products;
  const top5Share =
    topProducts && data && data.total_revenue > 0
      ? topProducts.reduce((sum, p) => sum + p.total_revenue, 0) /
        data.total_revenue
      : null;

  const retryAll = () => {
    summary.refetch();
    daily.refetch();
    top.refetch();
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm text-ink-muted">{greeting}</p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-deep sm:text-4xl">
            Your business, in focus.
          </h1>
          <p className="text-sm text-ink-muted">
            {view ? view.rangeText : "Sales, top products and demand in one place."}
          </p>
        </div>
        <Link
          href="/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-deep px-5 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0 active:scale-95"
        >
          <Upload className="size-4" aria-hidden />
          Upload sales data
        </Link>
      </header>

      {summary.isError ? (
        <ErrorState
          title="Could not load your sales"
          message={summary.error.message}
          onRetry={retryAll}
        />
      ) : summary.isPending ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-[28rem] lg:col-span-7" />
          <Skeleton className="h-[28rem] lg:col-span-5" />
        </div>
      ) : data && data.total_records === 0 ? (
        <EmptyState
          title="No sales data yet"
          text="Upload a CSV file with your sales to see revenue, top products and demand forecasts here."
          href="/upload"
          actionLabel="Upload sales data"
        />
      ) : data ? (
        <Stagger className="grid gap-5 lg:grid-cols-12">
          {daily.isError ? (
            <StaggerItem className="lg:col-span-12">
              <ErrorState
                title="Could not load daily sales"
                message={daily.error.message}
                onRetry={() => daily.refetch()}
              />
            </StaggerItem>
          ) : view ? (
            <>
              <StaggerItem className="lg:col-span-7">
                <RevenueHero
                  points={view.points}
                  hasPrevious={view.hasPrevious}
                  revenue={view.revenue}
                  delta={view.revenueDelta}
                  periodWord={view.periodWord}
                  caption={view.caption}
                />
              </StaggerItem>
              <StaggerItem className="lg:col-span-5">
                <KpiStack
                  revenue={view.revenue}
                  orders={view.orders}
                  units={view.units}
                  products={data.total_products}
                  ordersDelta={view.ordersDelta}
                  unitsDelta={view.unitsDelta}
                  deltaLabel={view.deltaLabel}
                  ordersSeries={view.ordersSeries}
                  unitsSeries={view.unitsSeries}
                  top5Share={top5Share}
                />
              </StaggerItem>
            </>
          ) : (
            <>
              <StaggerItem className="lg:col-span-7">
                <Skeleton className="h-[28rem]" />
              </StaggerItem>
              <StaggerItem className="lg:col-span-5">
                <Skeleton className="h-[28rem]" />
              </StaggerItem>
            </>
          )}

          <StaggerItem className="lg:col-span-5">
            {top.isError ? (
              <ErrorState
                title="Could not load top products"
                message={top.error.message}
                onRetry={() => top.refetch()}
              />
            ) : topProducts ? (
              <TopProductsPanel
                products={topProducts}
                totalUnits={data.total_quantity}
              />
            ) : (
              <Tile className="space-y-3 p-6">
                <Skeleton className="h-6 w-40" />
                {[0, 1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </Tile>
            )}
          </StaggerItem>

          <StaggerItem className="lg:col-span-7">
            <ForecastPreview stockCode={topProducts?.[0]?.stock_code ?? null} />
          </StaggerItem>

          {daily.data && (
            <StaggerItem className="lg:col-span-12">
              <Insights
                daily={daily.data.daily_sales}
                days={range.days}
                topProducts={topProducts ?? []}
                top5Share={top5Share}
              />
            </StaggerItem>
          )}
        </Stagger>
      ) : null}
    </div>
  );
}