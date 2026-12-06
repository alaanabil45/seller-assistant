"use client";

import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Check,
  Layers,
  Receipt,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import { CountUp } from "@/components/ui/count-up";
import { DarkPanel } from "@/components/ui/dark-panel";
import { IconChip, type ChipTone } from "@/components/ui/icon-chip";
import { Ring } from "@/components/ui/ring";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { Tile } from "@/components/ui/tile";
import type { UploadResponse } from "@/lib/api/types";
import { CHART } from "@/lib/chart-colors";
import { formatDateRange, formatMoney, formatNumber } from "@/lib/format";

interface UploadResultProps {
  data: UploadResponse;
  onReset: () => void;
}

export function UploadResult({ data, onReset }: UploadResultProps) {
  const q = data.data_quality;
  const s = data.sales_summary;
  const validShare = q.raw_rows > 0 ? q.valid_sales_rows / q.raw_rows : 0;

  const stats: { label: string; value: string; icon: typeof Receipt; tone: ChipTone }[] = [
    { label: "Revenue", value: formatMoney(s.total_revenue), icon: Receipt, tone: "coral" },
    { label: "Orders", value: formatNumber(s.total_orders), icon: ShoppingBag, tone: "peri" },
    { label: "Units", value: formatNumber(s.total_quantity), icon: Layers, tone: "gold" },
    { label: "Products", value: formatNumber(s.total_products), icon: Boxes, tone: "blush" },
  ];

  const excluded = [
    { label: "Cancelled invoices", value: q.cancelled_invoice_rows },
    { label: "Returns (negative quantity)", value: q.return_rows },
    { label: "Zero or negative price", value: q.invalid_price_rows },
  ];

  return (
    <Stagger className="grid gap-5 lg:grid-cols-12">
      <StaggerItem className="lg:col-span-7">
        <DarkPanel className="flex h-full flex-col justify-between gap-8 p-6 sm:p-8">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-peri">
            <span className="grid size-5 place-items-center rounded-full bg-gold text-deep">
              <Check className="size-3" aria-hidden />
            </span>
            Upload complete
          </p>
          <div className="space-y-2">
            <p className="font-display text-5xl font-medium tracking-tight sm:text-6xl">
              <CountUp value={data.saved_sales_rows} />
            </p>
            <p className="text-sm text-peri">
              sales lines saved from{" "}
              <span className="font-mono text-white">{data.filename}</span>
              {data.new_products_saved > 0 &&
                `, with ${formatNumber(data.new_products_saved)} new products`}
            </p>
          </div>
        </DarkPanel>
      </StaggerItem>

      <StaggerItem className="lg:col-span-5">
        <Tile accent="gold" className="flex h-full items-center gap-6 p-6">
          <Ring value={validShare} color={CHART.gold} size={112} strokeWidth={12}>
            <span className="font-display text-2xl font-medium text-deep">
              {(validShare * 100).toFixed(0)}%
            </span>
          </Ring>
          <div className="space-y-1">
            <p className="font-display text-lg font-medium text-deep">
              Rows kept
            </p>
            <p className="text-sm text-ink-muted">
              {formatNumber(q.valid_sales_rows)} of {formatNumber(q.raw_rows)}{" "}
              rows were valid completed sales.
            </p>
          </div>
        </Tile>
      </StaggerItem>

      {stats.map(({ label, value, icon, tone }) => (
        <StaggerItem key={label} className="lg:col-span-3">
          <Tile interactive className="flex items-center justify-between gap-3 p-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                {label}
              </p>
              <p className="font-display text-2xl font-medium tabular-nums text-deep">
                {value}
              </p>
            </div>
            <IconChip icon={icon} tone={tone} size="sm" />
          </Tile>
        </StaggerItem>
      ))}

      <StaggerItem className="lg:col-span-7">
        <Tile className="space-y-4 p-6">
          <div>
            <p className="font-display text-lg font-medium text-deep">
              Left out of your data
            </p>
            <p className="text-sm text-ink-muted">
              A row can fall in more than one group, so these do not add up to
              the total.
            </p>
          </div>
          <dl className="grid gap-4 sm:grid-cols-3">
            {excluded.map((row) => (
              <div key={row.label} className="rounded-xl bg-ice p-4">
                <dt className="text-xs text-ink-muted">{row.label}</dt>
                <dd className="font-display text-2xl font-medium tabular-nums text-deep">
                  {formatNumber(row.value)}
                </dd>
              </div>
            ))}
          </dl>
        </Tile>
      </StaggerItem>

      <StaggerItem className="lg:col-span-5">
        <Tile className="flex h-full flex-col justify-between gap-5 p-6">
          <div className="space-y-1">
            <p className="font-display text-lg font-medium text-deep">
              Period in this file
            </p>
            <p className="text-sm text-ink-muted">
              {formatDateRange(s.date_from, s.date_to)}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded-xl bg-deep px-4 py-2.5 text-sm font-medium text-white transition hover:bg-deep/90"
            >
              View dashboard
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium text-deep transition hover:bg-ice"
            >
              <RotateCcw className="size-4" aria-hidden />
              Upload another file
            </button>
          </div>
        </Tile>
      </StaggerItem>
    </Stagger>
  );
}