"use client";

import { ArrowDownRight, ArrowUpRight, Boxes, Layers, ShoppingBag } from "lucide-react";
import { CountUp } from "@/components/ui/count-up";
import { IconChip } from "@/components/ui/icon-chip";
import { Ring } from "@/components/ui/ring";
import { Sparkline } from "@/components/ui/sparkline";
import { Tile } from "@/components/ui/tile";
import { formatMoneyPrecise } from "@/lib/format";
import { CHART } from "@/lib/chart-colors";

function Delta({ value, label }: { value: number | null; label?: string }) {
  if (value === null || !Number.isFinite(value)) return null;
  const up = value >= 0;
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
      <span
        className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-medium text-deep ${
          up ? "bg-gold-soft" : "bg-coral-soft"
        }`}
      >
        {up ? (
          <ArrowUpRight className="size-3" aria-hidden />
        ) : (
          <ArrowDownRight className="size-3" aria-hidden />
        )}
        {up ? "+" : ""}
        {value.toFixed(1)}%
      </span>
      {label}
    </span>
  );
}

function Label({ children }: { children: string }) {
  return (
    <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
      {children}
    </p>
  );
}

interface KpiStackProps {
  revenue: number;
  orders: number;
  units: number;
  products: number;
  ordersDelta: number | null;
  unitsDelta: number | null;
  deltaLabel: string;
  ordersSeries: number[];
  unitsSeries: number[];
  /** Share (0 to 1) of total revenue made by the top 5 products */
  top5Share: number | null;
}

const NUMBER = "font-display text-4xl font-medium tracking-tight text-deep";

export function KpiStack({
  revenue,
  orders,
  units,
  products,
  ordersDelta,
  unitsDelta,
  deltaLabel,
  ordersSeries,
  unitsSeries,
  top5Share,
}: KpiStackProps) {
  return (
    <div className="flex h-full flex-col gap-5">
      <Tile accent="peri" interactive className="flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <Label>Orders</Label>
          <IconChip icon={ShoppingBag} tone="peri" size="sm" />
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className={NUMBER}>
              <CountUp value={orders} />
            </p>
            <Delta value={ordersDelta} label={deltaLabel} />
          </div>
          {ordersSeries.length > 1 && (
            <div className="w-32 sm:w-40">
              <Sparkline data={ordersSeries} color={CHART.deep} />
            </div>
          )}
        </div>
        {orders > 0 && (
          <p className="flex items-baseline justify-between gap-3 border-t border-line pt-3 text-sm text-ink-muted">
            Average order value
            <span className="font-display text-xl font-medium text-deep">
              <CountUp value={revenue / orders} format={formatMoneyPrecise} />
            </span>
          </p>
        )}
      </Tile>

      <Tile
        tone="gold-soft"
        accent="gold"
        interactive
        className="flex flex-col gap-3 p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <Label>Units sold</Label>
          <IconChip icon={Layers} tone="gold" size="sm" />
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className={NUMBER}>
              <CountUp value={units} />
            </p>
            <Delta value={unitsDelta} label={deltaLabel} />
          </div>
          {unitsSeries.length > 1 && (
            <div className="w-32 sm:w-40">
              <Sparkline data={unitsSeries} color={CHART.coral} />
            </div>
          )}
        </div>
      </Tile>

      <Tile accent="blush" interactive className="flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <Label>Products</Label>
          <IconChip icon={Boxes} tone="blush" size="sm" />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className={NUMBER}>
              <CountUp value={products} />
            </p>
            <p className="text-xs text-ink-muted">Unique stock codes, all time</p>
          </div>
          {top5Share !== null && (
            <div className="flex items-center gap-3">
              <p className="hidden max-w-[7rem] text-right text-xs text-ink-muted sm:block">
                of revenue comes from your 5 best sellers by units
              </p>
              <Ring value={top5Share} color={CHART.coral} size={84} strokeWidth={11}>
                <span className="font-display text-lg font-medium text-deep">
                  {Math.round(top5Share * 100)}%
                </span>
              </Ring>
            </div>
          )}
        </div>
      </Tile>
    </div>
  );
}