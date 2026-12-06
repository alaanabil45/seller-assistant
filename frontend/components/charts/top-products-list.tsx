"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Trophy } from "lucide-react";
import { IconChip } from "@/components/ui/icon-chip";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { Tile } from "@/components/ui/tile";
import type { TopProduct } from "@/lib/api/types";
import { formatMoney, formatNumber } from "@/lib/format";

export function TopProductsList({ products }: { products: TopProduct[] }) {
  const max = Math.max(...products.map((p) => p.total_quantity), 1);

  return (
    <Tile accent="pistachio" className="flex h-full flex-col gap-5 p-6">
      <div className="flex items-center gap-3">
        <IconChip icon={Trophy} tone="pistachio" size="sm" />
        <div>
          <p className="font-display text-xl font-semibold">Top products</p>
          <p className="text-sm text-ink-muted">Ranked by units sold</p>
        </div>
      </div>

      <Stagger className="flex-1 space-y-1">
        {products.map((product, index) => (
          <StaggerItem key={product.stock_code}>
            <Link
              href={`/products/${encodeURIComponent(product.stock_code)}`}
              className="block space-y-2 rounded-[10px] px-2 py-2 transition-colors hover:bg-ink/5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-ink-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-sm font-medium">
                    {product.stock_code}
                  </span>
                </p>
                <p className="text-right text-xs text-ink-muted">
                  <span className="font-medium text-ink">
                    {formatNumber(product.total_quantity)} units
                  </span>{" "}
                  · {formatMoney(product.total_revenue)}
                </p>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-ink/5">
                <motion.div
                  className="h-full rounded-full bg-pistachio"
                  initial={{ width: 0 }}
                  animate={{ width: `${(product.total_quantity / max) * 100}%` }}
                  transition={{
                    delay: 0.3 + index * 0.08,
                    duration: 0.7,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>

      <Link
        href="/products"
        className="group inline-flex items-center gap-2 text-sm font-medium"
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