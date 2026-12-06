"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export const RANGES = [
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "All", days: null },
] as const;

export type RangeLabel = (typeof RANGES)[number]["label"];

interface RangeContextValue {
  label: RangeLabel;
  /** null means "all data" */
  days: number | null;
  setLabel: (label: RangeLabel) => void;
}

const RangeContext = createContext<RangeContextValue | null>(null);

export function RangeProvider({ children }: { children: ReactNode }) {
  const [label, setLabel] = useState<RangeLabel>("All");

  const value = useMemo<RangeContextValue>(() => {
    const range = RANGES.find((r) => r.label === label) ?? RANGES[2];
    return { label, days: range.days, setLabel };
  }, [label]);

  return <RangeContext.Provider value={value}>{children}</RangeContext.Provider>;
}

export function useRange() {
  const ctx = useContext(RangeContext);
  if (!ctx) throw new Error("useRange must be used inside <RangeProvider>");
  return ctx;
}