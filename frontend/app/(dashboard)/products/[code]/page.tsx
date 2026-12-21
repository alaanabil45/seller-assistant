"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import { ArrowLeft, Layers, Tag } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { CountUp } from "@/components/ui/count-up";
import { DarkPanel } from "@/components/ui/dark-panel";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { StatCard } from "@/components/ui/stat-card";
import { ErrorState, Skeleton } from "@/components/ui/state-views";
import { useProductDemand, useProductDetails, useTopProducts } from "@/lib/api/hooks";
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

// Charts load after the page shell, which keeps Recharts out of the first bundle
const DemandHistory = dynamic(
  () => import("@/components/product/demand-history").then((m) => m.DemandHistory),
  { ssr: false, loading: () => <Skeleton className="h-96" /> },
);
const ForecastPanel = dynamic(
  () => import("@/components/product/forecast-panel").then((m) => m.ForecastPanel),
  { ssr: false, loading: () => <Skeleton className="h-[40rem]" /> },
);

// useParams needs a Suspense boundary when cacheComponents is on
export default function ProductPage() {
  return (
    <Suspense fallback={<Skeleton className="h-80" />}>
      <ProductRoute />
    </Suspense>
  );
}

// The key resets forecast inputs and replays the entrance for each product
function ProductRoute() {
  const params = useParams<{ code: string }>();
  const code = safeDecode(params.code);
  return <ProductProfile key={code} code={code} />;
}

function ProductProfile({ code }: { code: string }) {
  const top = useTopProducts(100);
  const rank = top.data?.top_products.findIndex((p) => p.stock_code === code) ?? -1;
  const details = useProductDetails(code);
  const demand = useProductDemand(code);
  const d = details.data;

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
        eyebrow={rank >= 0 ? `Number ${rank + 1} by units sold` : "Product"}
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

            </div>
          </StaggerItem>
        </Stagger>
      ) : null}

      {demand.isError ? (
        <ErrorState
          title="Could not load demand history"
          message={demand.error.message}
          onRetry={() => demand.refetch()}
        />
      ) : demand.data ? (
        <DemandHistory demand={demand.data} />
      ) : null}

      {demand.data ? (
        <ForecastPanel stockCode={code} history={demand.data.daily_demand} />
      ) : !demand.isError ? (
        <Skeleton className="h-80" />
      ) : null}
    </div>
  );
}