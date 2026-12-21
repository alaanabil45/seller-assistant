"use client";

import { useRef, useState, type DragEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FileSpreadsheet, UploadCloud, X } from "lucide-react";

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

interface DropzoneProps {
  file: File | null;
  onFile: (file: File) => void;
  onRemove?: () => void;
  disabled?: boolean;
}

export function Dropzone({ file, onFile, onRemove, disabled = false }: DropzoneProps) {
  const reduceMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function accept(candidate: File | undefined) {
    if (!candidate) return;
    if (!candidate.name.toLowerCase().endsWith(".csv")) {
      setError("Please choose a .csv file.");
      return;
    }
    if (candidate.size === 0) {
      setError("That file is empty. Please choose a file with sales rows.");
      return;
    }
    setError(null);
    onFile(candidate);
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) accept(event.dataTransfer.files?.[0]);
  }

  function onDragLeave(event: DragEvent<HTMLLabelElement>) {
    // Ignore leave events fired when the pointer moves onto a child element
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
  }

  return (
    <div className="space-y-3">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`block cursor-pointer rounded-[20px] p-2 transition ${dragging ? "scale-[1.01] bg-peri-soft" : "bg-ice"} ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="peer sr-only"
          disabled={disabled}
          onChange={(e) => {
            accept(e.target.files?.[0]);
            e.target.value = ""; // allow choosing the same file again
          }}
        />
        <span
          className={`flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-deep peer-focus-visible:ring-offset-2 ${dragging ? "border-deep bg-white" : "border-peri bg-white hover:border-deep"}`}
        >
          <motion.span
            className="grid size-16 place-items-center rounded-2xl bg-linear-to-br from-gold to-coral/70 text-deep"
            animate={{ y: dragging && !reduceMotion ? -8 : 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
          >
            <UploadCloud className="size-8" aria-hidden />
          </motion.span>
          <span className="space-y-1">
            <span className="block font-display text-xl font-medium text-deep">
              {dragging ? "Drop it here" : file ? "Choose a different file" : "Drag your sales CSV here"}
            </span>
            <span className="block text-sm text-ink-muted">or click to browse. CSV files only.</span>
          </span>
        </span>
      </label>

      {error && (
        <p role="alert" className="text-sm text-coral">
          {error}
        </p>
      )}

      {file && (
        <motion.div
          key={file.name + file.size}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-deep">
            <FileSpreadsheet className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium text-deep">{file.name}</span>
            <span className="block font-mono text-xs uppercase tracking-widest text-ink-muted">{formatBytes(file.size)}</span>
          </span>
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              aria-label={`Remove ${file.name}`}
              className="grid size-9 place-items-center rounded-lg text-ink-muted transition hover:bg-ice hover:text-deep active:scale-90 focus-visible:outline-2 focus-visible:outline-deep"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
}
