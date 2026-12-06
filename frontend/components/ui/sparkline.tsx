"use client";

import { useId, useMemo } from "react";
import { motion } from "framer-motion";

interface SparklineProps {
  data: number[];
  color: string;
  height?: number;
  className?: string;
}

export function Sparkline({
  data,
  color,
  height = 40,
  className = "",
}: SparklineProps) {
  const id = useId().replace(/:/g, "");

  const { line, area } = useMemo(() => {
    if (data.length < 2) return { line: "", area: "" };
    const w = 100;
    const h = 40;
    const pad = 3;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const points = data.map((v, i) => [
      (i / (data.length - 1)) * w,
      h - pad - ((v - min) / span) * (h - pad * 2),
    ]);
    const line = points
      .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`)
      .join(" ");
    return { line, area: `${line} L${w} ${h} L0 ${h} Z` };
  }, [data]);

  if (!line) return null;

  return (
    <svg
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      className={`w-full ${className}`}
      style={{ height }}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={area}
        fill={`url(#${id}-fill)`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}