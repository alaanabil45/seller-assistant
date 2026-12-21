"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { formatNumber } from "@/lib/format";

interface CountUpProps {
  value: number;
  format?: (value: number) => string;
  duration?: number;
}

export function CountUp({
  value,
  format = formatNumber,
  duration = 1.1,
}: CountUpProps) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);

  // Animate from the number on screen, so a range change does not restart at zero
  const shown = useRef(0);

  useEffect(() => {
    if (reduceMotion) return;
    const controls = animate(shown.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        shown.current = latest;
        setDisplay(latest);
      },
    });
    return () => controls.stop();
  }, [value, duration, reduceMotion]);

  return (
    <span className="tabular-nums">
      {format(reduceMotion ? value : display)}
    </span>
  );
}