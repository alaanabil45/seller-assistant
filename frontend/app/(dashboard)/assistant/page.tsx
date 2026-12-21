"use client";

import { Chat } from "@/components/assistant/chat";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state-views";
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

      <div>
          {all.error ? (
            <ErrorState
              title="Could not load your sales"
              message={all.error.message}
              onRetry={all.refetch}
            />
          ) : all.isPending ? (
            <Skeleton className="h-128" />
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
            <Skeleton className="h-128" />
          )}
      </div>
    </div>
  );
}