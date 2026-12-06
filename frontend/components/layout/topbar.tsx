"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bell,
  CalendarClock,
  ChevronDown,
  Menu,
  Search,
  Store,
  UserRound,
} from "lucide-react";
import { useSalesSummary } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { RANGES, useRange } from "@/lib/range-context";

function SoonIconButton({
  icon: Icon,
  label,
}: {
  icon: typeof Bell;
  label: string;
}) {
  return (
    <button
      type="button"
      disabled
      aria-label={`${label} (coming soon)`}
      title={`${label}: coming soon`}
      className="hidden size-10 cursor-not-allowed place-items-center rounded-xl border border-line bg-white text-ink-muted opacity-60 sm:grid"
    >
      <Icon className="size-[18px]" aria-hidden />
    </button>
  );
}

export function TopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { label: rangeLabel, setLabel } = useRange();
  const summary = useSalesSummary();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  // Press "/" anywhere (outside inputs) to jump to the search field
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "/") return;
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const code = query.trim();
    if (!code) return;
    router.push(`/products/${encodeURIComponent(code)}`);
    setQuery("");
    inputRef.current?.blur();
  }

  const data = summary.data;
  let status: string;
  if (summary.isPending) status = "Loading data...";
  else if (summary.isError) status = "Backend unreachable";
  else if (data && data.total_records > 0)
    status = `Data through ${formatDate(data.date_to)}`;
  else status = "No data yet";

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 bg-ice/85 px-5 py-3 backdrop-blur-sm sm:px-8 lg:px-10 print:hidden">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-white lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <form onSubmit={onSubmit} className="min-w-0 flex-1 sm:max-w-md">
        <label className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 shadow-soft">
          <Search className="size-4 shrink-0 text-ink-muted" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Open a product by stock code"
            aria-label="Open a product by stock code"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-muted"
          />
          <kbd className="hidden rounded-md border border-line bg-ice px-1.5 font-mono text-[10px] text-ink-muted sm:inline">
            /
          </kbd>
        </label>
      </form>

      <div className="ml-auto flex items-center gap-3">
        {(pathname === "/" || pathname === "/reports") && (
          <div
            role="group"
            aria-label="Date range"
            className="flex gap-1 rounded-xl border border-line bg-white p-1 shadow-soft"
          >
            {RANGES.map(({ label }) => {
              const active = label === rangeLabel;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLabel(label)}
                  className={`relative rounded-lg px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                    active ? "text-white" : "text-ink-muted hover:text-deep"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="topbar-range-pill"
                      className="absolute inset-0 rounded-lg bg-deep"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <span className="relative">{label}</span>
                </button>
              );
            })}
          </div>
        )}

        <p className="hidden items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-sm shadow-soft xl:flex">
          <CalendarClock className="size-4 text-ink-muted" aria-hidden />
          <span className="size-1.5 rounded-full bg-gold" aria-hidden />
          {status}
        </p>

        <button
          type="button"
          disabled
          title="Store selector: coming soon"
          className="hidden cursor-not-allowed items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink-muted opacity-60 md:inline-flex"
        >
          <Store className="size-4" aria-hidden />
          Store
          <span className="rounded-full bg-mist px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider">
            Soon
          </span>
          <ChevronDown className="size-4" aria-hidden />
        </button>

        <SoonIconButton icon={Bell} label="Notifications" />
        <SoonIconButton icon={UserRound} label="Profile" />
      </div>
    </header>
  );
}