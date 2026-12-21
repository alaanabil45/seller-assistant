import { peakDay, weekdayStats } from "./analytics";
import type { SalesSummary, TopProduct } from "./api/types";
import {
  formatDate,
  formatDateRange,
  formatMoney,
  formatMoneyPrecise,
  formatNumber,
} from "./format";
import type { PeriodMetrics } from "./use-period-metrics";

export interface AssistantContext {
  summary: SalesSummary;
  allTime: PeriodMetrics | null;
  last30: PeriodMetrics | null;
  /** Best sellers by units, from /sales/top-products */
  top: TopProduct[];
}

export interface Answer {
  text: string;
  items?: { label: string; value: string; href?: string }[];
  link?: { href: string; label: string };
}

export interface Intent {
  id: string;
  /** Shown as a suggestion button */
  label: string;
  keywords: string[];
  answer: (ctx: AssistantContext) => Answer;
}

export function signedPercent(value: number) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

const deltaText = (value: number | null) =>
  value === null ? "no earlier sales to compare" : signedPercent(value);

const NO_DATA: Answer = { text: "There is no sales data to answer that yet." };

const productLink = (code: string) => `/products/${encodeURIComponent(code)}`;

export const INTENTS: Intent[] = [
  {
    id: "totals",
    label: "How much have I sold in total?",
    keywords: ["in total", "overall", "all time", "so far", "how much have i sold"],
    answer: ({ summary }) => ({
      text: `${formatDateRange(summary.date_from, summary.date_to)}: ${formatMoney(summary.total_revenue)} in revenue from ${formatNumber(summary.total_orders)} orders, ${formatNumber(summary.total_quantity)} units across ${formatNumber(summary.total_products)} products.`,
    }),
  },
  {
    id: "best-seller",
    label: "What is my best-selling product?",
    keywords: ["best-selling", "best selling", "bestseller", "best seller", "number one", "#1"],
    answer: ({ top, summary }) => {
      const p = top[0];
      if (!p) return NO_DATA;
      const share =
        summary.total_quantity > 0
          ? ` That is ${((p.total_quantity / summary.total_quantity) * 100).toFixed(1)}% of all units sold.`
          : "";
      return {
        text: `Your best seller by units is ${p.stock_code}: ${formatNumber(p.total_quantity)} units and ${formatMoney(p.total_revenue)} in revenue.${share}`,
        link: { href: productLink(p.stock_code), label: "Open this product" },
      };
    },
  },
  {
    id: "top-products",
    label: "Show my top 5 products",
    keywords: ["top products", "top 5", "top five", "best products", "top sellers", "ranking", "sold the most"],
    answer: ({ top }) => {
      if (top.length === 0) return NO_DATA;
      return {
        text: "Your 5 best sellers by units sold:",
        items: top.slice(0, 5).map((p) => ({
          label: p.stock_code,
          value: `${formatNumber(p.total_quantity)} units · ${formatMoney(p.total_revenue)}`,
          href: productLink(p.stock_code),
        })),
      };
    },
  },
  {
    id: "recent",
    label: "How did the last 30 days compare?",
    keywords: ["last 30", "30 days", "compare", "previous period", "trend", "growing", "growth", "recent", "lately", "performing"],
    answer: ({ last30: m }) => {
      if (!m) return NO_DATA;
      const intro = `In the last ${m.days} days you made ${formatMoney(m.revenue)} from ${formatNumber(m.orders)} orders (${formatNumber(m.units)} units).`;
      if (!m.hasPrevious) {
        return {
          text: `${intro} Your data does not cover an earlier period of the same length, so there is nothing to compare it with yet.`,
        };
      }
      return {
        text: `${intro} Compared with the ${m.days} days before:`,
        items: [
          { label: "Revenue", value: deltaText(m.revenueDelta) },
          { label: "Orders", value: deltaText(m.ordersDelta) },
          { label: "Units", value: deltaText(m.unitsDelta) },
        ],
      };
    },
  },
  {
    id: "weekday",
    label: "Which weekday sells the most?",
    keywords: ["weekday", "day of the week", "which day", "busiest day", "day sells"],
    answer: ({ allTime }) => {
      const stats = allTime ? weekdayStats(allTime.points) : null;
      if (!stats) {
        return { text: "I need at least 14 days of sales to compare weekdays." };
      }
      return {
        text: `${stats.best.day} is your strongest day, averaging ${formatMoney(stats.best.avg)} in revenue. ${stats.worst.day} is the weakest at ${formatMoney(stats.worst.avg)}.`,
      };
    },
  },
  {
    id: "peak-day",
    label: "When was my best day?",
    keywords: ["best day", "peak", "record", "highest day", "biggest day"],
    answer: ({ allTime }) => {
      const peak = allTime ? peakDay(allTime.points) : null;
      if (!peak) return NO_DATA;
      return {
        text: `${formatDate(peak.date)} was your best day: ${formatMoney(peak.revenue)} from ${formatNumber(peak.orders)} orders and ${formatNumber(peak.units)} units.`,
      };
    },
  },
  {
    id: "aov",
    label: "What is my average order value?",
    keywords: ["average order", "order value", "aov", "basket"],
    answer: ({ allTime, last30 }) => {
      if (!allTime || allTime.orders === 0) return NO_DATA;
      const items = [
        {
          label: "All time",
          value: formatMoneyPrecise(allTime.revenue / allTime.orders),
        },
      ];
      if (last30 && last30.orders > 0 && !last30.isAllTime) {
        items.push({
          label: `Last ${last30.days} days`,
          value: formatMoneyPrecise(last30.revenue / last30.orders),
        });
      }
      return { text: "Average revenue per order:", items };
    },
  },
  {
    id: "concentration",
    label: "How much do my top products matter?",
    keywords: ["concentrat", "depend", "share of revenue", "reliant", "diversif", "top products matter"],
    answer: ({ top, summary }) => {
      if (top.length < 5 || summary.total_revenue <= 0) return NO_DATA;
      const share = (n: number) =>
        top.slice(0, n).reduce((sum, p) => sum + p.total_revenue, 0) /
        summary.total_revenue;
      const items = [
        { label: "Top 5 products", value: `${(share(5) * 100).toFixed(1)}% of revenue` },
      ];
      if (top.length >= 10) {
        items.push({
          label: "Top 10 products",
          value: `${(share(10) * 100).toFixed(1)}% of revenue`,
        });
      }
      return {
        text: "Share of all-time revenue from your best sellers (ranked by units sold):",
        items,
      };
    },
  },
  {
    id: "forecast-help",
    label: "How do I get a forecast or reorder advice?",
    keywords: ["forecast", "reorder", "restock", "inventory", "predict", "how much stock", "replenish"],
    answer: () => ({
      text: "Open any product, enter how many units you have in stock right now, and run the forecast. You get the next 30 days of expected demand and whether to reorder.",
      link: { href: "/products", label: "Browse products" },
    }),
  },
  {
    id: "upload-help",
    label: "How do I add more data?",
    keywords: ["upload", "import", "csv", "add data", "add more data"],
    answer: () => ({
      text: "Use the Upload data page. Upload each file only once: uploading the same file again adds its sales a second time.",
      link: { href: "/upload", label: "Go to Upload data" },
    }),
  },
];

export const FALLBACK: Answer = {
  text: "I can't answer that one yet. I only answer questions that can be worked out from your sales data, in English. Try one of the suggestions below.",
};

/** Picks the intent whose keywords match the most characters of the text, or null */
export function matchIntent(text: string): Intent | null {
  const q = text.toLowerCase();
  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    const score = intent.keywords.reduce(
      (n, keyword) => (q.includes(keyword) ? n + keyword.length : n),
      0,
    );
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }
  return best;
}