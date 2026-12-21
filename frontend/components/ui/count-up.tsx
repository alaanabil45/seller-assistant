"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { formatNumber } from "@/lib/format";
import { DURATION, EASE } from "@/lib/motion";

interface CountUpProps {
  value: number;
  format?: (value: number) => string;
  duration?: number;
}

/**
 * Counts from the number on screen to the new value. It writes straight to
 * the text node, so a 1-second count does not re-render React 60 times.
 */
export function CountUp({ value, format = formatNumber, duration = DURATION.slow * 2.75 }: CountUpProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  // Callers often pass an inline function; keep it out of the effect's dependencies
  const formatRef = useRef(format);
  useEffect(() => {
    formatRef.current = format;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduceMotion) {
      shown.current = value;
      el.textContent = formatRef.current(value);
      return;
    }
    const controls = animate(shown.current, value, {
      duration,
      ease: EASE,
      onUpdate: (latest) => {
        shown.current = latest;
        el.textContent = formatRef.current(latest);
      },
    });
    return () => controls.stop();
  }, [value, duration, reduceMotion]);

  // The final value is the server-rendered text, so nothing flashes or shifts
  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
    </span>
  );
}
