"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Trophy } from "lucide-react";
import { IconChip } from "@/components/ui/icon-chip";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { Tile } from "@/components/ui/tile";
import type { TopProduct } from "@/lib/api/types";
import { formatMoney, formatNumber } from "@/lib/format";

interface TopProductsPanelProps {
  products: TopProduct[];
  /** Total units sold across all products (from /sales/summary) */
  totalUnits: number;
}

export function TopProductsPanel({ products, totalUnits }: TopProductsPanelProps) {
  const max = Math.max(...products.map((p) => p.total_quantity), 1);

  return (
    <Tile accent="gold" className="flex h-full flex-col gap-5 p-6">
      <div className="flex items-center gap-3">
        <IconChip icon={Trophy} tone="gold" size="sm" />
        <div>
          <p className="font-display text-xl font-medium text-deep">
            Top products
          </p>
          <p className="text-sm text-ink-muted">Best sellers by units, all time</p>
        </div>
      </div>

      <Stagger className="flex-1 space-y-1">
        {products.map((product, index) => (
          <StaggerItem key={product.stock_code}>
            <Link
              href={`/products/${encodeURIComponent(product.stock_code)}`}
              className="flex items-center gap-4 rounded-xl px-2 py-2.5 transition-colors hover:bg-mist/60"
            >
              <span className="w-9 shrink-0 font-display text-2xl font-medium text-peri">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 space-y-1.5">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-mono text-sm font-medium text-deep">
                    {product.stock_code}
                  </span>
                  <span className="shrink-0 text-xs text-ink-muted">
                    <span className="font-semibold text-ink">
                      {formatNumber(product.total_quantity)}
                    </span>{" "}
                    units · {formatMoney(product.total_revenue)}
                  </span>
                </span>
                <span className="block h-1.5 overflow-hidden rounded-full bg-mist">
                  <motion.span
                    className="block h-full rounded-full bg-linear-to-r from-gold to-coral"
                    initial={{ width: 0 }}
                    animate={{ width: `${(product.total_quantity / max) * 100}%` }}
                    transition={{
                      delay: 0.3 + index * 0.08,
                      duration: 0.8,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </span>
                {totalUnits > 0 && (
                  <span className="block text-[11px] text-ink-muted">
                    {((product.total_quantity / totalUnits) * 100).toFixed(1)}% of
                    all units sold
                  </span>
                )}
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>

      <Link
        href="/products"
        className="group inline-flex items-center gap-2 text-sm font-medium text-deep"
      >
        View all products
        <ArrowRight
          className="size-4 transition-transform group-hover:translate-x-1"
          aria-hidden
        />
      </Link>
    </Tile>
  );
}