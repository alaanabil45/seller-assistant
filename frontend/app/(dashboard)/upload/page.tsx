"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FileSpreadsheet, TriangleAlert, UploadCloud } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { IconChip } from "@/components/ui/icon-chip";
import { Tile } from "@/components/ui/tile";
import { Dropzone } from "@/components/upload/dropzone";
import { UploadProgress } from "@/components/upload/upload-progress";
import { UploadResult } from "@/components/upload/upload-result";
import { useUploadWithProgress } from "@/lib/api/upload";
import { explainUploadError } from "@/lib/api/upload-errors";

const REQUIRED_COLUMNS = ["Invoice", "StockCode", "Quantity", "Price", "InvoiceDate"];

function Guide() {
  return (
    <Tile accent="peri" className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <IconChip icon={FileSpreadsheet} tone="peri" size="sm" />
        <p className="font-display text-xl font-medium text-deep">
          What your file needs
        </p>
      </div>

      <div className="space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          File type: CSV only (.csv)
        </p>
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Required columns
        </p>
        <ul className="flex flex-wrap gap-2">
          {REQUIRED_COLUMNS.map((column) => (
            <li
              key={column}
              className="rounded-lg bg-peri-soft px-2.5 py-1 font-mono text-xs text-deep"
            >
              {column}
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-muted">
          A <span className="font-mono text-xs">Description</span> column is
          optional and is used for product names.
        </p>
      </div>

      <div className="space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Rows that are skipped
        </p>
        <ul className="list-inside list-disc space-y-1 text-sm text-ink-muted">
          <li>Cancelled invoices (invoice numbers starting with C)</li>
          <li>Returns (negative quantity)</li>
          <li>Rows with a zero or negative price, or missing values</li>
        </ul>
      </div>

      <div className="flex gap-3 rounded-xl bg-gold-soft p-4">
        <TriangleAlert className="mt-0.5 size-5 shrink-0 text-deep" aria-hidden />
        <p className="text-sm text-deep">
          <span className="font-semibold">Uploading the same file twice adds its sales twice.</span>{" "}
          Your totals would double. Upload each file once.
        </p>
      </div>
    </Tile>
  );
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const { upload, phase, progress, error, data, reset } = useUploadWithProgress();
  const busy = phase === "uploading" || phase === "processing";

  function startOver() {
    reset();
    setFile(null);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Upload data"
        title="Bring your sales in."
        description="Upload a CSV file and every page of your dashboard updates with it."
      />

      {phase === "done" && data ? (
        <UploadResult data={data} onReset={startOver} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            {busy ? (
              <UploadProgress file={file} phase={phase} progress={progress} />
            ) : (
              <>
                <Dropzone
                  file={file}
                  onFile={(next) => {
                    if (phase === "error") reset(); // a new file clears the old error
                    setFile(next);
                  }}
                  onRemove={startOver}
                />

                {phase === "error" && error && (() => {
                  const problem = explainUploadError(error);
                  return (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-2 rounded-2xl border border-coral/40 bg-coral-soft p-5"
                    >
                      <p className="font-display text-lg font-medium text-deep">{problem.title}</p>
                      <p className="text-sm text-ink">{problem.hint}</p>
                      {problem.canRetry && file && (
                        <button
                          type="button"
                          onClick={() => upload(file)}
                          className="rounded-lg bg-deep px-4 py-2 text-sm font-medium text-white transition active:scale-95"
                        >
                          Try again
                        </button>
                      )}
                    </motion.div>
                  );
                })()}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={!file}
                    onClick={() => file && upload(file)}
                    className="inline-flex items-center gap-2 rounded-xl bg-deep px-5 py-3 text-sm font-medium text-white transition hover:bg-deep/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <UploadCloud className="size-4" aria-hidden />
                    Upload file
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-5">
            <Guide />
          </div>
        </div>
      )}
    </div>
  );
}