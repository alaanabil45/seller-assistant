"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Download, Printer } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ReportDocument } from "@/components/reports/report-document";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state-views";
import { downloadCsv, toCsv } from "@/lib/csv";
import { usePeriodMetrics } from "@/lib/use-period-metrics";
import { RANGES, useRange } from "@/lib/range-context";

const BUTTON =
  "inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium text-deep transition hover:bg-ice disabled:cursor-not-allowed disabled:opacity-40";

export default function ReportsPage() {
  const range = useRange();
  const { summary, top, metrics, isPending, error, refetch } = usePeriodMetrics(
    range.days,
    10,
  );

  function exportDaily() {
    if (!metrics) return;
    const csv = toCsv(
      ["date", "revenue", "orders", "units"],
      metrics.points.map((p) => [
        p.date,
        Number(p.revenue.toFixed(2)),
        p.orders,
        p.units,
      ]),
    );
    downloadCsv(`daily-sales_${metrics.from}_${metrics.to}.csv`, csv);
    finished("daily");
  }

  function exportTop() {
    if (!top) return;
    const csv = toCsv(
      ["rank", "stock_code", "units", "revenue", "orders"],
      top.map((p, index) => [
        index + 1,
        p.stock_code,
        p.total_quantity,
        Number(p.total_revenue.toFixed(2)),
        p.total_orders,
      ]),
    );
    downloadCsv("top-products.csv", csv);
    finished("top");
  }

  const ready = !!metrics && !!top;
  const [done, setDone] = useState<string | null>(null);

  function finished(name: string) {
    setDone(name);
    window.setTimeout(() => setDone(null), 2500);
  }

  return (
    <div className="space-y-8">
      <div className="print:hidden">
        <PageHeader
          eyebrow="Reports"
          title="Business report."
          description="A report built from your real sales. It follows the period selected at the top (30D, 90D or All)."
          actions={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                disabled={!ready}
                className="inline-flex items-center gap-2 rounded-xl bg-deep px-4 py-2.5 text-sm font-medium text-white transition hover:bg-deep/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Printer className="size-4" aria-hidden />
                Print / Save as PDF
              </button>
              <button type="button" onClick={exportDaily} disabled={!ready} className={BUTTON}>
                {done === "daily" ? <Check className="size-4" aria-hidden /> : <Download className="size-4" aria-hidden />}
                {done === "daily" ? "Downloaded" : "Daily sales CSV"}
              </button>
              <button type="button" onClick={exportTop} disabled={!ready} className={BUTTON}>
                {done === "top" ? <Check className="size-4" aria-hidden /> : <Download className="size-4" aria-hidden />}
                {done === "top" ? "Downloaded" : "Top products CSV"}
              </button>
            </div>
          }
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <span className="text-sm text-ink-muted">Reporting period</span>
        <div className="flex gap-1 rounded-xl bg-white p-1">
          {RANGES.map((r) => (
            <button
              key={r.label}
              type="button"
              aria-pressed={range.label === r.label}
              onClick={() => range.setLabel(r.label)}
              className={`rounded-lg px-4 py-1.5 text-sm transition active:scale-95 ${range.label === r.label ? "bg-deep text-white" : "text-ink-muted hover:text-deep"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <span className="sr-only" role="status">{done ? "Download complete" : ""}</span>
      </div>

      {error ? (
        <ErrorState
          title="Could not build the report"
          message={error.message}
          onRetry={refetch}
        />
      ) : isPending ? (
        <Skeleton className="h-160" />
      ) : summary && summary.total_records === 0 ? (
        <EmptyState
          title="Nothing to report yet"
          text="Upload your sales file and your report will be built from it."
          href="/upload"
          actionLabel="Upload sales data"
        />
      ) : summary && metrics && top ? (
        <motion.div key={range.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <ReportDocument metrics={metrics} summary={summary} top={top} generatedAt={new Date()} />
        </motion.div>
      ) : (
        <Skeleton className="h-160" />
      )}
    </div>
  );
}