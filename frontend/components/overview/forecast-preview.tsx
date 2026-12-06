"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarClock, Sparkles } from "lucide-react";
import { DemandForecastChart } from "@/components/product/demand-forecast-chart";
import { IconChip } from "@/components/ui/icon-chip";
import { ErrorState, Skeleton } from "@/components/ui/state-views";
import { Tile } from "@/components/ui/tile";
import { useProductForecast } from "@/lib/api/forecast";
import { useProductDemand } from "@/lib/api/hooks";
import { formatNumber } from "@/lib/format";

export function ForecastPreview({ stockCode }: { stockCode: string | null }) {
  const [run, setRun] = useState(false);
  const demand = useProductDemand(run ? stockCode : null);
  // current_stock is required by the endpoint; only the demand curve is shown here
  const forecast = useProductForecast(run ? stockCode : null, run ? 0 : null);

  const forecastTotal = forecast.data
    ? forecast.data.future_forecast.reduce((sum, p) => sum + p.predicted_quantity, 0)
    : 0;

  return (
    <Tile accent="coral" className="flex h-full flex-col gap-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <IconChip icon={CalendarClock} tone="coral" size="sm" />
          <div>
            <p className="font-display text-xl font-medium text-deep">
              Forecast preview
            </p>
            <p className="text-sm text-ink-muted">
              {stockCode ? (
                <>
                  Next 30 days of demand for{" "}
                  <span className="font-mono text-ink">{stockCode}</span>
                </>
              ) : (
                "Available once you have sales data"
              )}
            </p>
          </div>
        </div>
        {stockCode && !run && (
          <button
            type="button"
            onClick={() => setRun(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-deep px-4 py-2.5 text-sm font-medium text-white transition hover:bg-deep/90"
          >
            <Sparkles className="size-4" aria-hidden />
            Preview forecast
          </button>
        )}
      </div>

      {!run ? (
        <p className="rounded-xl bg-ice px-4 py-3 text-sm text-ink-muted">
          Uses the sales history of your best seller. The model trains on demand,
          so it takes a few seconds.
        </p>
      ) : forecast.isError ? (
        <ErrorState
          title="Could not build the forecast"
          message={forecast.error.message}
          onRetry={() => forecast.refetch()}
        />
      ) : demand.isError ? (
        <ErrorState
          title="Could not load demand history"
          message={demand.error.message}
          onRetry={() => demand.refetch()}
        />
      ) : forecast.data && demand.data ? (
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">
            About{" "}
            <span className="font-display text-lg font-medium text-deep">
              {formatNumber(Math.round(forecastTotal))} units
            </span>{" "}
            expected over the next {forecast.data.future_forecast.length} days.
          </p>
          <DemandForecastChart
            history={demand.data.daily_demand}
            forecast={forecast.data.future_forecast}
          />
          <p className="text-xs text-ink-muted">
            This shows the predicted demand only. Reorder advice needs your real
            stock level.
          </p>
          <Link
            href={`/products/${encodeURIComponent(stockCode as string)}`}
            className="group inline-flex items-center gap-2 text-sm font-medium text-deep"
          >
            Get inventory advice for this product
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-ink-muted">
            Training the model. This can take a few seconds...
          </p>
          <Skeleton className="h-64" />
        </div>
      )}
    </Tile>
  );
}