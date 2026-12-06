"use client";

import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { CountUp } from "@/components/ui/count-up";
import { IconChip, type ChipTone } from "@/components/ui/icon-chip";
import { Sparkline } from "@/components/ui/sparkline";
import { Tile, type TileAccent } from "@/components/ui/tile";
import { CHART } from "@/lib/chart-colors";

const ACCENT_COLOR: Record<TileAccent, string> = {
  coral: CHART.coral,
  gold: CHART.gold,
  blush: CHART.blush,
  peri: CHART.peri,
  deep: CHART.deep,
  violet: CHART.deep,
  pistachio: CHART.gold,
  mint: CHART.peri,
};

interface StatCardProps {
  label: string;
  value: number;
  format?: (value: number) => string;
  hint?: string;
  icon: LucideIcon;
  tone: ChipTone;
  accent: TileAccent;
  /** Real history only: leave it out when there is none */
  sparkline?: number[];
  /** Percent change versus the previous period, if it can be computed */
  delta?: number | null;
  deltaLabel?: string;
}

export function StatCard({
  label,
  value,
  format,
  hint,
  icon,
  tone,
  accent,
  sparkline,
  delta,
  deltaLabel,
}: StatCardProps) {
  const hasDelta = typeof delta === "number" && Number.isFinite(delta);
  const up = hasDelta && (delta as number) >= 0;

  return (
    <Tile accent={accent} interactive className="flex h-full flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
          {label}
        </p>
        <IconChip icon={icon} tone={tone} size="sm" />
      </div>

      <div className="space-y-2">
        <p className="font-display text-4xl font-medium tracking-tight text-deep">
          <CountUp value={value} format={format} />
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          {hasDelta && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-deep ${
                up ? "bg-gold-soft" : "bg-coral-soft"
              }`}
            >
              {up ? (
                <ArrowUpRight className="size-3" aria-hidden />
              ) : (
                <ArrowDownRight className="size-3" aria-hidden />
              )}
              {up ? "+" : ""}
              {(delta as number).toFixed(1)}%
            </span>
          )}
          {(deltaLabel && hasDelta ? deltaLabel : hint) && (
            <span>{deltaLabel && hasDelta ? deltaLabel : hint}</span>
          )}
        </div>
      </div>

      {sparkline && sparkline.length > 1 && (
        <div className="mt-auto pt-1">
          <Sparkline data={sparkline} color={ACCENT_COLOR[accent]} />
        </div>
      )}
    </Tile>
  );
}