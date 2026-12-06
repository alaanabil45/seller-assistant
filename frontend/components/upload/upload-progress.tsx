"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, FileSpreadsheet } from "lucide-react";
import { formatBytes } from "@/components/upload/dropzone";
import { IconChip } from "@/components/ui/icon-chip";
import { Tile } from "@/components/ui/tile";
import type { UploadPhase } from "@/lib/api/upload";

interface UploadProgressProps {
  file: File | null;
  phase: UploadPhase;
  progress: number;
}

export function UploadProgress({ file, phase, progress }: UploadProgressProps) {
  const reduceMotion = useReducedMotion();
  const uploading = phase === "uploading";
  const percent = Math.round(progress * 100);

  const steps = [
    { label: "Uploading file", active: uploading, done: !uploading },
    { label: "Checking and saving rows", active: !uploading, done: false },
  ];

  return (
    <Tile accent="gold" className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <IconChip icon={FileSpreadsheet} tone="gold" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-medium text-deep">
            {file?.name ?? "Your file"}
          </p>
          {file && (
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              {formatBytes(file.size)}
            </p>
          )}
        </div>
        {uploading && (
          <p className="font-display text-3xl font-medium tabular-nums text-deep">
            {percent}%
          </p>
        )}
      </div>

      <div className="relative h-2.5 overflow-hidden rounded-full bg-mist">
        {uploading ? (
          <motion.span
            className="absolute inset-y-0 left-0 rounded-full bg-linear-to-r from-gold to-coral"
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          />
        ) : reduceMotion ? (
          <span className="absolute inset-0 rounded-full bg-linear-to-r from-gold to-coral opacity-70" />
        ) : (
          <motion.span
            className="absolute inset-y-0 w-1/3 rounded-full bg-linear-to-r from-gold to-coral"
            animate={{ left: ["-35%", "100%"] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </div>

      <ol className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
        {steps.map((step) => (
          <li
            key={step.label}
            className={`flex items-center gap-2 ${
              step.active || step.done ? "text-deep" : "text-ink-muted"
            }`}
          >
            <span
              className={`grid size-5 place-items-center rounded-full text-[10px] ${
                step.done ? "bg-gold text-deep" : "bg-mist"
              }`}
            >
              {step.done ? <Check className="size-3" aria-hidden /> : null}
            </span>
            {step.label}
          </li>
        ))}
      </ol>

      {!uploading && (
        <p className="rounded-xl bg-ice px-4 py-3 text-sm text-ink-muted">
          Your file arrived. The server is checking and saving every row. Large
          files can take a few minutes, so please keep this page open.
        </p>
      )}
    </Tile>
  );
}