"use client";

import Link from "next/link";
import { PackageOpen, RotateCw, TriangleAlert } from "lucide-react";
import { IconChip } from "@/components/ui/icon-chip";
import { Tile } from "@/components/ui/tile";

/** Pulsing placeholder block shown while data loads */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-xl bg-mist ${className}`}
    />
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <Tile tone="coral-soft" className="flex flex-wrap items-center gap-4 p-5">
      <IconChip icon={TriangleAlert} tone="coral" />
      <div className="min-w-0 flex-1">
        <p className="font-display text-lg font-semibold text-deep">{title}</p>
        <p className="text-sm text-ink-muted">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl border border-deep/15 bg-white px-3 py-2 text-sm font-medium transition hover:bg-ice"
        >
          <RotateCw className="size-4" aria-hidden />
          Try again
        </button>
      )}
    </Tile>
  );
}

interface EmptyStateProps {
  title: string;
  text: string;
  href?: string;
  actionLabel?: string;
}

export function EmptyState({ title, text, href, actionLabel }: EmptyStateProps) {
  return (
    <Tile className="flex flex-col items-center gap-4 px-6 py-14 text-center">
      <IconChip icon={PackageOpen} tone="peri" size="lg" />
      <div className="space-y-1">
        <p className="font-display text-xl font-semibold text-deep">{title}</p>
        <p className="max-w-md text-sm text-ink-muted">{text}</p>
      </div>
      {href && actionLabel && (
        <Link
          href={href}
          className="rounded-xl bg-deep px-4 py-2.5 text-sm font-medium text-white transition hover:bg-deep/90"
        >
          {actionLabel}
        </Link>
      )}
    </Tile>
  );
}