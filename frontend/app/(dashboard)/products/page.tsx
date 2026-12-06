"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state-views";
import { Tile } from "@/components/ui/tile";
import { useTopProducts } from "@/lib/api/hooks";
import { formatMoney, formatNumber } from "@/lib/format";

const GRID =
  "grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3 px-5 sm:grid-cols-[2.75rem_minmax(0,1fr)_7rem_8rem_6rem]";

export default function ProductsPage() {
  const router = useRouter();
  const top = useTopProducts(100);
  const [query, setQuery] = useState("");
  const [code, setCode] = useState("");

  const all = top.data?.top_products;
  const max = Math.max(...(all ?? []).map((p) => p.total_quantity), 1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const ranked = (all ?? []).map((product, index) => ({
      product,
      rank: index + 1,
    }));
    return q
      ? ranked.filter(({ product }) =>
          product.stock_code.toLowerCase().includes(q),
        )
      : ranked;
  }, [all, query]);

  function openCode(event: FormEvent) {
    event.preventDefault();
    const value = code.trim();
    if (value) router.push(`/products/${encodeURIComponent(value)}`);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Products"
        title="Product performance."
        description="Your 100 best-selling products. Open one to see its demand and forecast."
      />

      <Stagger>
        <StaggerItem>
          <Tile accent="peri" className="grid gap-5 p-5 md:grid-cols-2">
            <label className="space-y-1">
              <span className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                Filter this list
              </span>
              <span className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5">
                <Search className="size-4 text-ink-muted" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by stock code"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-ink-muted"
                />
              </span>
            </label>

            <form onSubmit={openCode} className="space-y-1">
              <span className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                Open any stock code
              </span>
              <span className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. 85123A"
                  className="w-full rounded-xl border border-line bg-white px-3 py-2.5 font-mono text-sm placeholder:text-ink-muted"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-deep px-4 py-2 text-sm font-medium text-white transition hover:bg-deep/90"
                >
                  Open
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              </span>
            </form>
          </Tile>
        </StaggerItem>
      </Stagger>

      {top.isError ? (
        <ErrorState
          title="Could not load products"
          message={top.error.message}
          onRetry={() => top.refetch()}
        />
      ) : top.isPending ? (
        <Tile className="space-y-3 p-5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </Tile>
      ) : all && all.length === 0 ? (
        <EmptyState
          title="No products yet"
          text="Upload your sales file and your best sellers will show up here."
          href="/upload"
          actionLabel="Upload sales data"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No match"
          text="No product in your top 100 has that stock code. Use Open any stock code to look it up directly."
        />
      ) : (
        <div className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Showing {formatNumber(filtered.length)} of{" "}
            {formatNumber(all?.length ?? 0)}
          </p>
          <Tile className="overflow-hidden">
            <div
              className={`${GRID} bg-ice py-3 font-mono text-[10px] uppercase tracking-widest text-ink-muted`}
            >
              <span>#</span>
              <span>Stock code</span>
              <span className="text-right">Units</span>
              <span className="hidden text-right sm:block">Revenue</span>
              <span className="hidden text-right sm:block">Orders</span>
            </div>
            {filtered.map(({ product, rank }) => (
              <Link
                key={product.stock_code}
                href={`/products/${encodeURIComponent(product.stock_code)}`}
                className={`${GRID} border-t border-line py-3 transition-colors hover:bg-ice`}
              >
                <span className="font-display text-xl font-medium text-peri">
                  {String(rank).padStart(2, "0")}
                </span>
                <span className="space-y-1.5">
                  <span className="block font-mono text-sm font-medium text-deep">
                    {product.stock_code}
                  </span>
                  <span className="block h-1 overflow-hidden rounded-full bg-mist">
                    <span
                      className="block h-full rounded-full bg-linear-to-r from-gold to-coral"
                      style={{
                        width: `${(product.total_quantity / max) * 100}%`,
                      }}
                    />
                  </span>
                </span>
                <span className="text-right text-sm font-medium tabular-nums">
                  {formatNumber(product.total_quantity)}
                </span>
                <span className="hidden text-right text-sm tabular-nums sm:block">
                  {formatMoney(product.total_revenue)}
                </span>
                <span className="hidden text-right text-sm tabular-nums text-ink-muted sm:block">
                  {formatNumber(product.total_orders)}
                </span>
              </Link>
            ))}
          </Tile>
        </div>
      )}
    </div>
  );
}