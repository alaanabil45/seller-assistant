"use client";

import { Info } from "lucide-react";
import { Chat } from "@/components/assistant/chat";
import { PageHeader } from "@/components/layout/page-header";
import { IconChip } from "@/components/ui/icon-chip";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state-views";
import { Tile } from "@/components/ui/tile";
import { usePeriodMetrics } from "@/lib/use-period-metrics";

export default function AssistantPage() {
  const all = usePeriodMetrics(null, 10);
  const recent = usePeriodMetrics(30, 10);

  const summary = all.summary;
  const top = all.top;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Assistant"
        title="Ask your data."
        description="Quick answers about your sales, calculated live from your uploaded data."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {all.error ? (
            <ErrorState
              title="Could not load your sales"
              message={all.error.message}
              onRetry={all.refetch}
            />
          ) : all.isPending ? (
            <Skeleton className="h-[32rem]" />
          ) : summary && summary.total_records === 0 ? (
            <EmptyState
              title="No sales data yet"
              text="Upload your sales file and you can start asking questions about it."
              href="/upload"
              actionLabel="Upload sales data"
            />
          ) : summary && top ? (
            <Chat
              ctx={{
                summary,
                allTime: all.metrics,
                last30: recent.metrics,
                top,
              }}
            />
          ) : (
            <Skeleton className="h-[32rem]" />
          )}
        </div>

        <div className="lg:col-span-4">
          <Tile tone="gold-soft" className="space-y-4 p-6">
            <div className="flex items-center gap-3">
              <IconChip icon={Info} tone="gold" size="sm" />
              <p className="font-display text-lg font-medium text-deep">
                How this assistant works
              </p>
            </div>
            <p className="text-sm text-ink">
              It is a data assistant, not an AI model. It recognises a set of
              questions and answers each one with a calculation on your real
              sales data. Nothing is guessed or made up.
            </p>
            <p className="text-sm text-ink-muted">
              If it cannot answer, it says so. A language-model assistant that
              understands any question would need a new endpoint in the
              backend.
            </p>
          </Tile>
        </div>
      </div>
    </div>
  );
}