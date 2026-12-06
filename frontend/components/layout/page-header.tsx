"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div className="space-y-4">
        {eyebrow && (
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-ink-muted">
            <span className="size-1.5 rounded-full bg-gold" aria-hidden />
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-4xl font-medium tracking-tight text-deep sm:text-5xl sm:leading-[1.05]">
          {title}
        </h1>
        <motion.span
          aria-hidden
          className="block h-1 rounded-full bg-linear-to-r from-gold via-coral to-blush"
          initial={{ width: 0 }}
          animate={{ width: 72 }}
          transition={{ delay: 0.25, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
        {description && (
          <p className="max-w-xl text-ink-muted">{description}</p>
        )}
      </div>
      {actions}
    </header>
  );
}