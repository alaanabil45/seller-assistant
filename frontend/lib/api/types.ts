/**
 * Types for the Seller Assistant FastAPI backend.
 * Each type mirrors the JSON returned by backend/app/api/sales.py.
 * Dates always arrive as strings (the backend uses str(...)).
 */

/* ---------- GET /sales/summary ---------- */

export interface SalesSummary {
  total_records: number;
  total_orders: number;
  total_products: number;
  total_quantity: number;
  total_revenue: number;
  /** "None" (a string) when the database has no sales yet */
  date_from: string;
  date_to: string;
}

/* ---------- GET /sales/daily ---------- */

export interface DailySalesPoint {
  date: string; // e.g. "2010-12-01"
  total_orders: number;
  total_quantity: number;
  total_revenue: number;
}

export interface DailySalesResponse {
  daily_sales: DailySalesPoint[];
}

/* ---------- GET /sales/top-products?limit=10 ---------- */

export interface TopProduct {
  stock_code: string;
  total_quantity: number;
  total_revenue: number;
  total_orders: number;
}

export interface TopProductsResponse {
  top_products: TopProduct[];
}

/* ---------- GET /sales/products/{stock_code} ---------- */

export interface ProductDetails {
  stock_code: string;
  /** Can be null if the product has no stored name */
  name: string | null;
  total_quantity: number;
  total_revenue: number;
  total_orders: number;
  average_price: number;
  first_sale: string;
  last_sale: string;
}

/* ---------- GET /sales/products/{stock_code}/demand ---------- */

export interface DemandPoint {
  date: string;
  quantity: number;
}

export interface ProductDemand {
  stock_code: string;
  total_quantity: number;
  calendar_days: number;
  active_days: number;
  zero_sales_days: number;
  average_daily_demand: number;
  max_daily_demand: number;
  last_30_calendar_days_average: number;
  daily_demand: DemandPoint[];
}

/* ---------- POST /sales/upload ---------- */

export interface UploadDataQuality {
  raw_rows: number;
  valid_sales_rows: number;
  cancelled_invoice_rows: number;
  return_rows: number;
  invalid_price_rows: number;
}

export interface UploadSalesSummary {
  total_orders: number;
  total_products: number;
  total_quantity: number;
  total_revenue: number;
  date_from: string;
  date_to: string;
}

export interface UploadResponse {
  message: string;
  filename: string;
  store_id: number;
  saved_sales_rows: number;
  new_products_saved: number;
  data_quality: UploadDataQuality;
  sales_summary: UploadSalesSummary;
}

/* ---------- Errors (FastAPI format) ---------- */

/**
 * FastAPI errors look like { detail: ... } where detail is:
 * - a string (most errors, e.g. "Product not found.")
 * - { missing_columns: string[] } (CSV missing required columns)
 * - an array of validation issues (HTTP 422, e.g. a bad query parameter)
 */
export type ApiErrorDetail =
  | string
  | { missing_columns: string[] }
  | Array<{ loc: Array<string | number>; msg: string; type: string }>;

export interface ApiErrorBody {
  detail: ApiErrorDetail;
}