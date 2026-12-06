"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Layers, Tag } from "lucide-react";
import { ForecastPanel } from "@/components/product/forecast-panel";
import { PageHeader } from "@/components/layout/page-header";
import { CountUp } from "@/components/ui/count-up";
import { DarkPanel } from "@/components/ui/dark-panel";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { Sparkline } from "@/components/ui/sparkline";
import { StatCard } from "@/components/ui/stat-card";
import { ErrorState, Skeleton } from "@/components/ui/state-views";
import { Tile } from "@/components/ui/tile";
import { useProductDemand, useProductDetails } from "@/lib/api/hooks";
import { CHART } from "@/lib/chart-colors";
import {
  formatDateRange,
  formatMoney,
  formatMoneyPrecise,
  formatNumber,
} from "@/lib/format";

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export default function ProductPage() {
  const params = useParams<{ code: string }>();
  const code = safeDecode(params.code);
  const details = useProductDetails(code);
  const demand = useProductDemand(code);
  const d = details.data;

  const demandFigures = demand.data
    ? [
        {
          label: "Avg per day",
          value: formatNumber(demand.data.average_daily_demand),
        },
        {
          label: "Last 30 days avg",
          value: formatNumber(demand.data.last_30_calendar_days_average),
        },
        {
          label: "Days with sales",
          value: `${formatNumber(demand.data.active_days)} of ${formatNumber(demand.data.calendar_days)}`,
        },
        {
          label: "Peak day",
          value: `${formatNumber(demand.data.max_daily_demand)} units`,
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <Link
        href="/products"
        className="group inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-deep"
      >
        <ArrowLeft
          className="size-4 transition-transform group-hover:-translate-x-1"
          aria-hidden
        />
        All products
      </Link>

      <PageHeader
        eyebrow={`Product · ${code}`}
        title={d?.name ?? code}
        description={
          d ? `Sold ${formatDateRange(d.first_sale, d.last_sale)}` : undefined
        }
      />

      {details.isError ? (
        <ErrorState
          title="Could not load this product"
          message={details.error.message}
          onRetry={() => details.refetch()}
        />
      ) : details.isPending ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-64 lg:col-span-5" />
          <Skeleton className="h-64 lg:col-span-7" />
        </div>
      ) : d ? (
        <Stagger className="grid gap-5 lg:grid-cols-12">
          <StaggerItem className="lg:col-span-5">
            <DarkPanel className="flex h-full flex-col justify-between gap-8 p-6 sm:p-8">
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-peri">
                <span className="size-1.5 rounded-full bg-gold" aria-hidden />
                Revenue · all time
              </p>
              <div className="space-y-2">
                <p className="font-display text-5xl font-medium tracking-tight">
                  <CountUp value={d.total_revenue} format={formatMoney} duration={1.4} />
                </p>
                <p className="text-sm text-peri">
                  From {formatNumber(d.total_orders)} orders
                </p>
              </div>
            </DarkPanel>
          </StaggerItem>

          <StaggerItem className="lg:col-span-7">
            <div className="grid gap-5 sm:grid-cols-2">
              <StatCard
                label="Units sold"
                value={d.total_quantity}
                icon={Layers}
                tone="gold"
                accent="gold"
              />
              <StatCard
                label="Average price"
                value={d.average_price}
                format={formatMoneyPrecise}
                icon={Tag}
                tone="peri"
                accent="peri"
              />

              <div className="sm:col-span-2">
                {demand.isError ? (
                  <ErrorState
                    title="Could not load demand history"
                    message={demand.error.message}
                    onRetry={() => demand.refetch()}
                  />
                ) : demand.data ? (
                  <Tile accent="blush" className="space-y-5 p-5">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-display text-lg font-medium text-deep">
                        Daily demand
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                        Last 90 days
                      </p>
                    </div>
                    <Sparkline
                      data={demand.data.daily_demand
                        .slice(-90)
                        .map((p) => p.quantity)}
                      color={CHART.coral}
                      height={72}
                    />
                    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {demandFigures.map((f) => (
                        <div key={f.label}>
                          <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                            {f.label}
                          </dt>
                          <dd className="font-display text-xl font-medium tabular-nums text-deep">
                            {f.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </Tile>
                ) : (
                  <Skeleton className="h-48" />
                )}
              </div>
            </div>
          </StaggerItem>
        </Stagger>
      ) : null}

      {demand.data ? (
        <ForecastPanel stockCode={code} history={demand.data.daily_demand} />
      ) : !demand.isError ? (
        <Skeleton className="h-80" />
      ) : null}
    </div>
  );
}