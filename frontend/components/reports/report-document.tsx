"use client";

import { TOOLTIP_PROPS } from "@/components/charts/tooltip-style";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { peakDay, weekdayRows, weekdayStats } from "@/lib/analytics";
import type { SalesSummary, TopProduct } from "@/lib/api/types";
import { signedPercent } from "@/lib/assistant";
import { CHART } from "@/lib/chart-colors";
import {
  formatDate,
  formatDateRange,
  formatMoney,
  formatMoneyCompact,
  formatMoneyPrecise,
  formatNumber,
  formatShortDate,
} from "@/lib/format";
import type { PeriodMetrics } from "@/lib/use-period-metrics";

function buildObservations(
  m: PeriodMetrics,
  top: TopProduct[],
  summary: SalesSummary,
) {
  const out: string[] = [];

  if (m.revenueDelta !== null) {
    out.push(
      `Revenue is ${signedPercent(m.revenueDelta)} compared with the previous ${m.days} days.`,
    );
  }
  const weekday = weekdayStats(m.points);
  if (weekday) {
    out.push(
      `${weekday.best.day} is the strongest weekday in this period, averaging ${formatMoney(weekday.best.avg)} a day. ${weekday.worst.day} is the weakest at ${formatMoney(weekday.worst.avg)}.`,
    );
  }
  const peak = peakDay(m.points);
  if (peak) {
    out.push(
      `The peak day was ${formatDate(peak.date)}, with ${formatMoney(peak.revenue)} from ${formatNumber(peak.orders)} orders.`,
    );
  }
  if (top[0]) {
    out.push(
      `The best seller overall is ${top[0].stock_code}, with ${formatNumber(top[0].total_quantity)} units sold and ${formatMoney(top[0].total_revenue)} in revenue.`,
    );
  }
  if (top.length >= 5 && summary.total_revenue > 0) {
    const share =
      top.slice(0, 5).reduce((sum, p) => sum + p.total_revenue, 0) /
      summary.total_revenue;
    out.push(
      `The 5 best sellers by units account for ${(share * 100).toFixed(1)}% of all-time revenue.`,
    );
  }
  return out;
}

function Kpi({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="space-y-1 border-l-2 border-gold pl-4">
      <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
        {label}
      </p>
      <p className="font-display text-3xl font-medium tabular-nums text-deep">
        {value}
      </p>
      {note && <p className="text-xs text-ink-muted">{note}</p>}
    </div>
  );
}

interface ReportDocumentProps {
  metrics: PeriodMetrics;
  summary: SalesSummary;
  top: TopProduct[];
  generatedAt: Date;
}

export function ReportDocument({
  metrics: m,
  summary,
  top,
  generatedAt,
}: ReportDocumentProps) {
  const observations = buildObservations(m, top, summary);
  const weekdays = weekdayRows(m.points);
  const change = m.revenueDelta === null ? "" : ` Revenue is ${signedPercent(m.revenueDelta)} compared with the previous ${m.days} days.`;
  const compareNote = m.hasPrevious ? `vs previous ${m.days} days` : undefined;
  const delta = (value: number | null) =>
    value === null ? compareNote : `${signedPercent(value)} ${compareNote ?? ""}`.trim();

  return (
    <article className="tile space-y-10 bg-white p-6 sm:p-10 print:space-y-8 print:border-0 print:p-0">
      <header className="space-y-4 break-inside-avoid border-b border-line pb-6">
        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-ink-muted">
          <span className="size-1.5 rounded-full bg-gold" aria-hidden />
          Seller Assistant · Business report
        </p>
        <h2 className="font-display text-4xl font-medium tracking-tight text-deep">
          {m.isAllTime ? "All sales" : `Last ${m.days} days`}
        </h2>
        <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-ink-muted">Period</dt>
            <dd className="font-medium">{formatDateRange(m.from, m.to)}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">Data through</dt>
            <dd className="font-medium">{formatDate(summary.date_to)}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">Generated</dt>
            <dd className="font-medium">
              {new Intl.DateTimeFormat("en-GB", {
                dateStyle: "long",
                timeStyle: "short",
              }).format(generatedAt)}
            </dd>
          </div>
        </dl>
      </header>

      <section className="break-inside-avoid space-y-3">
        <h3 className="font-display text-xl font-medium text-deep">Executive summary</h3>
        <p className="max-w-3xl text-lg leading-relaxed text-ink">
          {m.isAllTime ? "Across all your sales" : `In the last ${m.days} days`} you made{" "}
          <strong className="font-semibold text-deep">{formatMoney(m.revenue)}</strong> from{" "}
          {formatNumber(m.orders)} orders and {formatNumber(m.units)} units
          {m.orders > 0 && `, an average of ${formatMoneyPrecise(m.revenue / m.orders)} per order`}.
          {change}
        </p>
        <p className="rounded-xl bg-ice px-4 py-2 text-sm text-ink-muted">
          This report contains historical results only. It includes no forecasts or estimates.
          Demand forecasts are on each product page.
        </p>
      </section>

      <section className="break-inside-avoid space-y-4">
        <h3 className="font-display text-xl font-medium text-deep">Key metrics</h3>
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          <Kpi label="Revenue" value={formatMoney(m.revenue)} note={delta(m.revenueDelta)} />
          <Kpi label="Orders" value={formatNumber(m.orders)} note={delta(m.ordersDelta)} />
          <Kpi label="Units sold" value={formatNumber(m.units)} note={delta(m.unitsDelta)} />
          <Kpi
            label="Average order"
            value={m.orders > 0 ? formatMoneyPrecise(m.revenue / m.orders) : "n/a"}
          />
        </div>
      </section>

      <section className="break-inside-avoid space-y-4">
        <h3 className="font-display text-xl font-medium text-deep">
          Revenue by day
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={m.points}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="report-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART.gold} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={CHART.gold} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={(value: string) => formatShortDate(value)}
                tick={{ fill: CHART.axis, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={48}
                interval="preserveStartEnd"
              />
              <YAxis
                tickFormatter={(value: number) => formatMoneyCompact(value)}
                tick={{ fill: CHART.axis, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={60}
              />
              <Tooltip {...TOOLTIP_PROPS}
                formatter={(value) => formatMoney(Number(value))}
                labelFormatter={(label) => formatDate(String(label))}
              />
              {m.hasPrevious && (
                <Line
                  type="monotone"
                  name="Previous period"
                  dataKey="prevRevenue"
                  stroke={CHART.peri}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                  isAnimationActive={false}
                />
              )}
              <Area
                type="monotone"
                name="Revenue"
                dataKey="revenue"
                stroke={CHART.coral}
                strokeWidth={2}
                fill="url(#report-fill)"
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>

      {weekdays && (
        <section className="break-inside-avoid space-y-4">
          <div>
            <h3 className="font-display text-xl font-medium text-deep">Revenue by weekday</h3>
            <p className="text-sm text-ink-muted">Average revenue per day, within this period.</p>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekdays} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={CHART.grid} strokeDasharray="3 3" />
                <XAxis dataKey="day" tickFormatter={(v: string) => v.slice(0, 3)} tick={{ fill: CHART.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v: number) => formatMoneyCompact(v)} tick={{ fill: CHART.axis, fontSize: 11 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip {...TOOLTIP_PROPS} formatter={(value) => [formatMoney(Number(value)), "Average per day"]} />
                <Bar dataKey="avg" fill={CHART.coral} radius={[6, 6, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {top.length > 0 && (
        <section className="break-inside-avoid space-y-4">
          <div>
            <h3 className="font-display text-xl font-medium text-deep">
              Top products
            </h3>
            <p className="text-sm text-ink-muted">
              Best sellers by units, across all time.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                  <th className="py-2 pr-3 font-medium">#</th>
                  <th className="py-2 pr-3 font-medium">Stock code</th>
                  <th className="px-3 py-2 text-right font-medium">Units</th>
                  <th className="px-3 py-2 text-right font-medium">Revenue</th>
                  <th className="px-3 py-2 text-right font-medium">Orders</th>
                  <th className="py-2 pl-3 text-right font-medium">Revenue share</th>
                </tr>
              </thead>
              <tbody>
                {top.map((p, index) => (
                  <tr key={p.stock_code} className="border-b border-line/70">
                    <td className="py-2 pr-3 text-ink-muted">{index + 1}</td>
                    <td className="py-2 pr-3 font-mono font-medium text-deep">
                      {p.stock_code}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {formatNumber(p.total_quantity)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {formatMoney(p.total_revenue)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {formatNumber(p.total_orders)}
                    </td>
                    <td className="py-2 pl-3 text-right tabular-nums">
                      {summary.total_revenue > 0 ? (
                        <span className="inline-flex items-center gap-2">
                          <span aria-hidden className="inline-block h-1.5 w-16 rounded-full bg-mist [print-color-adjust:exact]">
                            <span
                              className="block h-full rounded-full bg-gold [print-color-adjust:exact]"
                              style={{ width: `${Math.min(100, (p.total_revenue / summary.total_revenue) * 400)}%` }}
                            />
                          </span>
                          {((p.total_revenue / summary.total_revenue) * 100).toFixed(1)}%
                        </span>
                      ) : (
                        "n/a"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {observations.length > 0 && (
        <section className="break-inside-avoid space-y-3">
          <h3 className="font-display text-xl font-medium text-deep">
            What the data shows
          </h3>
          <ul className="list-inside list-disc space-y-1.5 text-sm text-ink">
            {observations.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}

      <footer className="break-inside-avoid space-y-1 border-t border-line pt-4 text-xs text-ink-muted">
        <p className="font-medium text-ink">How these numbers are calculated</p>
        <p>
          Revenue, orders and units for a period are summed from daily totals,
          and days without sales count as zero. Changes compare a period with
          the one before it, of the same length, and appear only when your data
          covers it. Top products and the product count cover all time, and the bars show each product against 25% of all revenue.
          Cancelled invoices, returns and zero-price rows were left out when the
          data was uploaded.
        </p>
      </footer>
    </article>
  );
}