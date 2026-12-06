// The backend does not send a currency. The sample dataset (online_retail_II) is in GBP.
// Change this one line if your data uses another currency.
const CURRENCY = "GBP";

const numberFmt = new Intl.NumberFormat("en-US");
const compactFmt = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const moneyFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});
const moneyPreciseFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const moneyCompactFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: CURRENCY,
  notation: "compact",
  maximumFractionDigits: 1,
});
const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const shortDateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** 1234567 -> "1,234,567" */
export function formatNumber(value: number) {
  return numberFmt.format(value);
}

/** 1234567 -> "1.2M" */
export function formatCompact(value: number) {
  return compactFmt.format(value);
}

/** 1234.5 -> "£1,235" */
export function formatMoney(value: number) {
  return moneyFmt.format(value);
}

/** 1234.5 -> "£1,234.50" */
export function formatMoneyPrecise(value: number) {
  return moneyPreciseFmt.format(value);
}

/** 1234567 -> "£1.2M" */
export function formatMoneyCompact(value: number) {
  return moneyCompactFmt.format(value);
}

/**
 * Backend dates are strings like "2010-12-01" or "2010-12-01 08:26:00",
 * or the literal "None" when there is no data. Returns "-" for anything unusable.
 */
function parseBackendDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const [, y, m, d] = match;
  return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
}

/** "2010-12-01" -> "1 Dec 2010" */
export function formatDate(value: string | null | undefined) {
  const date = parseBackendDate(value);
  return date ? dateFmt.format(date) : "-";
}

/** "2010-12-01" -> "1 Dec" (for chart axes) */
export function formatShortDate(value: string | null | undefined) {
  const date = parseBackendDate(value);
  return date ? shortDateFmt.format(date) : "-";
}

/** Returns "1 Dec 2010 to 9 Dec 2011", or "No data yet" */
export function formatDateRange(
  from: string | null | undefined,
  to: string | null | undefined,
) {
  if (!parseBackendDate(from) || !parseBackendDate(to)) return "No data yet";
  return `${formatDate(from)} to ${formatDate(to)}`;
}