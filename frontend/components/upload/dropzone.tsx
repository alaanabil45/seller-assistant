"use client";

import { useRef, useState, type DragEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FileSpreadsheet, UploadCloud } from "lucide-react";

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

interface DropzoneProps {
  file: File | null;
  onFile: (file: File) => void;
  disabled?: boolean;
}

export function Dropzone({ file, onFile, disabled = false }: DropzoneProps) {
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
    setError(null);
    onFile(candidate);
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) accept(event.dataTransfer.files?.[0]);
  }

  return (
    <div className="space-y-2">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center gap-4 rounded-[16px] border-2 border-dashed px-6 py-14 text-center transition-colors focus-within:ring-2 focus-within:ring-deep focus-within:ring-offset-2 ${
          dragging
            ? "border-deep bg-peri-soft"
            : "border-peri bg-white hover:border-deep hover:bg-ice"
        } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            accept(e.target.files?.[0]);
            e.target.value = ""; // allow choosing the same file again
          }}
        />

        <motion.span
          className="grid size-16 place-items-center rounded-2xl bg-linear-to-br from-gold to-coral/70 text-deep"
          animate={
            reduceMotion ? undefined : { y: dragging ? -8 : [0, -5, 0] }
          }
          transition={
            dragging
              ? { type: "spring", stiffness: 300, damping: 15 }
              : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
          }
        >
          {file ? (
            <FileSpreadsheet className="size-8" aria-hidden />
          ) : (
            <UploadCloud className="size-8" aria-hidden />
          )}
        </motion.span>

        {file ? (
          <div className="space-y-1">
            <p className="font-display text-xl font-medium text-deep">
              {file.name}
            </p>
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              {formatBytes(file.size)} · click to choose another file
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="font-display text-xl font-medium text-deep">
              {dragging ? "Drop it here" : "Drag your sales CSV here"}
            </p>
            <p className="text-sm text-ink-muted">
              or click to browse your computer
            </p>
          </div>
        )}
      </label>

      {error && (
        <p role="alert" className="text-sm text-coral">
          {error}
        </p>
      )}
    </div>
  );
}