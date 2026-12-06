"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface RingProps {
  /** 0 to 1 */
  value: number;
  color: string;
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  children?: ReactNode;
}

export function Ring({
  value,
  color,
  size = 96,
  strokeWidth = 10,
  trackColor = "#e6eff8",
  children,
}: RingProps) {
  const clamped = Math.min(1, Math.max(0, value));
  const radius = (100 - strokeWidth) / 2;

  return (
    <div
      className="relative inline-grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
        <g transform="rotate(-90 50 50)">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: clamped }}
            transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          />
        </g>
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}