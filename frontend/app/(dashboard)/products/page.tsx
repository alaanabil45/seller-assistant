"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state-views";
import { Tile } from "@/components/ui/tile";
import { useTopProducts } from "@/lib/api/hooks";
import { formatMoney, formatNumber } from "@/lib/format";

const SORTS = [
  ["total_quantity", "Units"],
  ["total_revenue", "Revenue"],
  ["total_orders", "Orders"],
] as const;

const GRID =
  "grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3 px-5 sm:grid-cols-[2.75rem_minmax(0,1fr)_7rem_8rem_6rem]";

const PAGE_SIZE = 12;

export default function ProductsPage() {
  const router = useRouter();
  const top = useTopProducts(100);
  const [query, setQuery] = useState("");
  const [code, setCode] = useState("");
  const [sort, setSort] = useState<(typeof SORTS)[number][0]>("total_quantity");

  const all = top.data?.top_products;
  const max = Math.max(...(all ?? []).map((p) => p[sort]), 1);
  const perUnit = (all ?? [])
    .map((p) => p.total_revenue / Math.max(p.total_quantity, 1))
    .sort((a, b) => a - b);
  const highPrice = perUnit[Math.floor(perUnit.length * 0.75)] ?? Infinity;

  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const ranked = [...(all ?? [])].sort((a, b) => b[sort] - a[sort]).map((product, index) => ({
      product,
      rank: index + 1,
    }));
    return q
      ? ranked.filter(({ product }) =>
          product.stock_code.toLowerCase().includes(q),
        )
      : ranked;
  }, [all, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
const currentPage = Math.min(page, pageCount);

const paginated = filtered.slice(
  (currentPage - 1) * PAGE_SIZE,
  currentPage * PAGE_SIZE,
);

const startItem = filtered.length === 0
  ? 0
  : (currentPage - 1) * PAGE_SIZE + 1;

const endItem = Math.min(currentPage * PAGE_SIZE, filtered.length);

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
        description="Your 100 best sellers by units. Open one to see its demand and forecast."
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
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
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
            Showing {formatNumber(startItem)}–{formatNumber(endItem)} of{" "}
            {formatNumber(filtered.length)} products
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-muted">Sort by</span>
            {SORTS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={sort === key}
                onClick={() => {
                  setSort(key);
                  setPage(1);
                }}
                className={`rounded-full px-4 py-1.5 transition active:scale-95 ${sort === key ? "bg-deep text-white" : "bg-white text-deep hover:bg-mist"}`}
              >
                {label}
              </button>
            ))}
          </div>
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
            {paginated.map(({ product, rank }) => (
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
                    {product.total_revenue / Math.max(product.total_quantity, 1) >= highPrice && (
                      <span className="ml-2 rounded-full bg-blush-soft px-2 py-0.5 font-sans text-xs">
                        High revenue per unit
                      </span>
                    )}
                  </span>
                  <span className="block h-1 overflow-hidden rounded-full bg-mist">
                    <span
                      className="block h-full rounded-full bg-linear-to-r from-gold to-coral"
                      style={{
                        width: `${(product[sort] / max) * 100}%`,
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
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
            <p className="text-sm text-ink-muted">
              Page {currentPage} of {pageCount}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-2 text-sm text-deep transition hover:bg-ice disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
                Previous
              </button>

              {Array.from({ length: pageCount }, (_, i) => i + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  aria-current={currentPage === pageNumber ? "page" : undefined}
                  onClick={() => setPage(pageNumber)}
                  className={`size-9 rounded-xl text-sm font-medium transition ${
                    currentPage === pageNumber
                      ? "bg-deep text-white"
                      : "bg-white text-deep hover:bg-ice"
                  }`}
                >
                  {pageNumber}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === pageCount}
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                className="flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-2 text-sm text-deep transition hover:bg-ice disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}