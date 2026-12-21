import { CHART } from "@/lib/chart-colors";

/** Shared look for Recharts' default tooltip, matching the custom tooltips */
export const TOOLTIP_PROPS = {
  contentStyle: {
    borderRadius: 12,
    border: `1px solid ${CHART.grid}`,
    boxShadow: "0 12px 32px -14px rgb(72 96 160 / 0.3)",
    fontSize: 13,
  },
  cursor: { stroke: CHART.deep, strokeOpacity: 0.2 },
} as const;
