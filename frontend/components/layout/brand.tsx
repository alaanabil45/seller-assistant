"use client";

import Link from "next/link";
import { motion } from "framer-motion";

function LogoMark() {
  return (
    <svg viewBox="0 0 40 40" className="size-10 shrink-0" aria-hidden>
      <circle cx="20" cy="20" r="20" fill="#171744" />
      <motion.path
        d="M9.5 25a10.5 10.5 0 0 1 21 0"
        fill="none"
        stroke="#ffb34d"
        strokeWidth="3.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      />
      <circle cx="20" cy="25" r="2.6" fill="#ffffff" />
    </svg>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-3"
      aria-label="Seller Assistant home"
    >
      <LogoMark />
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-lg font-semibold text-deep">
            Seller Assistant
          </span>
          <span className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            Business intelligence
          </span>
        </span>
      )}
    </Link>
  );
}