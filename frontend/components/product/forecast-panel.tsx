"use client";

import { useState, type FormEvent } from "react";
import { CalendarClock, PackageCheck, TriangleAlert } from "lucide-react";
import { DemandForecastChart } from "@/components/product/demand-forecast-chart";
import { CountUp } from "@/components/ui/count-up";
import { IconChip } from "@/components/ui/icon-chip";
import { ErrorState, Skeleton } from "@/components/ui/state-views";
import { Tile } from "@/components/ui/tile";
import { useProductForecast } from "@/lib/api/forecast";
import type { ProductForecast } from "@/lib/api/forecast-types";
import type { DemandPoint } from "@/lib/api/types";
import { formatDate, formatNumber } from "@/lib/format";

const round1 = (n: number) => Math.round(n * 10) / 10;

function InventoryAdvice({ data }: { data: ProductForecast }) {
  const rec = data.inventory_recommendation;
  const reorder = rec.should_reorder;

  const metrics = [
    {
      help: "How long your entered stock lasts at the forecast rate.",
      label: "Days of stock",
      value:
        rec.days_of_stock === null
          ? "n/a"
          : formatNumber(round1(rec.days_of_stock)),
    },
    { help: "Order when stock falls to this level.", label: "Reorder point", value: formatNumber(round1(rec.reorder_point)) },
    { help: "Extra units kept in case demand beats the forecast.", label: "Safety stock", value: formatNumber(round1(rec.safety_stock)) },
    {
      help: "Units expected to sell while you wait for a delivery.",
      label: `Demand in ${rec.lead_time_days} days`,
      value: formatNumber(round1(rec.lead_time_demand)),
    },
    {
      help: "Average predicted daily sales.",
      label: "Forecast per day",
      value: formatNumber(round1(rec.average_daily_demand)),
    },
  ];

  return (
    <Tile
      tone={reorder ? "coral-soft" : "peri-soft"}
      className="space-y-5 p-5"
    >
      <p className="rounded-xl border border-dashed border-deep/30 bg-white px-4 py-2 text-sm text-deep">
        Hypothetical scenario based on the {formatNumber(rec.current_stock)} units you
        entered. This is not read from an inventory system.
      </p>
      <div className="flex items-center gap-4">
        <IconChip
          icon={reorder ? TriangleAlert : PackageCheck}
          tone={reorder ? "coral" : "peri"}
        />
        <div>
          <p className="font-display text-2xl font-medium text-deep">
            {reorder ? (
              <>
                Reorder <CountUp value={rec.recommended_order_quantity} /> units
              </>
            ) : (
              "No reorder needed in this scenario"
            )}
          </p>
          <p className="text-sm text-ink-muted">
            {reorder
              ? `Your stock of ${formatNumber(rec.current_stock)} is at or below the reorder point.`
              : `Your stock of ${formatNumber(rec.current_stock)} is above the reorder point.`}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {metrics.map((m) => (
          <div key={m.label}>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              {m.label}
            </dt>
            <dd className="font-display text-2xl font-medium tabular-nums text-deep">
              {m.value}
            </dd>
            <details className="text-xs text-ink-muted">
              <summary className="cursor-pointer hover:text-deep">What is this?</summary>
              <p className="pt-1">{m.help}</p>
            </details>
          </div>
        ))}
      </dl>
    </Tile>
  );
}

function ModelComparison({ data }: { data: ProductForecast }) {
  const rows = [
    data.evaluation,
    data.moving_average_evaluation,
    data.random_forest_evaluation,
  ];
  const best = rows.reduce((a, b) => (b.WAPE < a.WAPE ? b : a));

  return (
    <div className="space-y-3">
      <div>
        <p className="font-display text-lg font-medium text-deep">
          Model comparison
        </p>
        <p className="text-sm text-ink-muted">
          Tested on {formatDate(data.test_start_date)} to{" "}
          {formatDate(data.test_end_date)} ({formatNumber(data.testing_rows)}{" "}
          days). Lower errors are better.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              <th className="py-2 pr-4 font-medium">Model</th>
              <th className="px-4 py-2 text-right font-medium">MAE</th>
              <th className="px-4 py-2 text-right font-medium">RMSE</th>
              <th className="py-2 pl-4 text-right font-medium">WAPE</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.model} className="border-t border-line">
                <td className="py-2.5 pr-4 font-medium text-deep">
                  {row.model}
                  {row.model === best.model && (
                    <span className="ml-2 rounded-full bg-gold-soft px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-deep">
                      Best
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5 text-right tabular-nums">{row.MAE}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{row.RMSE}</td>
                <td className="py-2.5 pl-4 text-right tabular-nums">
                  {row.WAPE}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FeatureBars({ data }: { data: ProductForecast }) {
  const top = data.feature_importance.slice(0, 5);
  const max = Math.max(...top.map((f) => f.importance), 0.0001);

  return (
    <div className="space-y-3">
      <div>
        <p className="font-display text-lg font-medium text-deep">
          What drives demand
        </p>
        <p className="text-sm text-ink-muted">
          Most influential inputs of the Random Forest model.
        </p>
      </div>
      <ul className="space-y-2.5">
        {top.map((f) => (
          <li key={f.feature} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-mono">{f.feature}</span>
              <span className="tabular-nums text-ink-muted">
                {round1(f.importance * 100)}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-mist">
              <div
                className="h-full rounded-full bg-linear-to-r from-gold to-coral"
                style={{ width: `${(f.importance / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ForecastPanel({
  stockCode,
  history,
}: {
  stockCode: string;
  history: DemandPoint[];
}) {
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const forecast = useProductForecast(stockCode, submitted);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const value = Number(input);
    if (input.trim() === "" || !Number.isFinite(value) || value < 0) {
      setFormError("Enter your current stock as a number (0 or more).");
      return;
    }
    setFormError(null);
    setSubmitted(value);
  }

  return (
    <Tile accent="coral" className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <IconChip icon={CalendarClock} tone="coral" size="sm" />
          <div>
            <p className="font-display text-xl font-medium text-deep">
              Forecast and inventory advice
            </p>
            <p className="text-sm text-ink-muted">
              Predicts the next 30 days and tells you when to reorder.
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-2">
          <label className="space-y-1">
            <span className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              Current stock (units)
            </span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. 1000"
              className="w-40 rounded-xl border border-line bg-white px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            className="rounded-xl bg-deep px-4 py-2 text-sm font-medium text-white transition hover:bg-deep/90"
          >
            {submitted === null ? "Run forecast" : "Update"}
          </button>
        </form>
      </div>

      {formError && <p className="text-sm text-coral">{formError}</p>}

      {submitted === null ? (
        <p className="rounded-xl bg-ice px-4 py-3 text-sm text-ink-muted">
          Enter how many units you have in stock right now, then run the
          forecast.
        </p>
      ) : forecast.isError ? (
        <ErrorState
          title="Could not build the forecast"
          message={forecast.error.message}
          onRetry={() => forecast.refetch()}
        />
      ) : forecast.data ? (
        <div className="space-y-8">
          <InventoryAdvice data={forecast.data} />
          <DemandForecastChart
            history={history}
            forecast={forecast.data.future_forecast}
          />
          <p className="text-xs text-ink-muted">
            The model gives a single estimate per day with no uncertainty range, so
            actual sales may be higher or lower.
          </p>
          <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <ModelComparison data={forecast.data} />
            </div>
            <div className="lg:col-span-2">
              <FeatureBars data={forecast.data} />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-ink-muted">
            Training the model. This can take a few seconds...
          </p>
          <Skeleton className="h-24" />
          <Skeleton className="h-64" />
        </div>
      )}
    </Tile>
  );
}