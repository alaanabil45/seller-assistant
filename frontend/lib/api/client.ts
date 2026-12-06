import type {
  ApiErrorBody,
  ApiErrorDetail,
  DailySalesResponse,
  ProductDemand,
  ProductDetails,
  SalesSummary,
  TopProductsResponse,
  UploadResponse,
} from "./types";

// Requests go through the Next.js proxy (see next.config.ts):
// /api/sales/summary  ->  http://127.0.0.1:8000/sales/summary
const API_BASE = "/api";

export class ApiError extends Error {
  status: number;
  detail: ApiErrorDetail | null;

  constructor(message: string, status: number, detail: ApiErrorDetail | null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

export function describeDetail(
  detail: ApiErrorDetail | undefined,
  fallback: string,
): string {
  if (!detail) return fallback;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join(", ");
  if ("missing_columns" in detail) {
    return `Missing required columns: ${detail.missing_columns.join(", ")}`;
  }
  return fallback;
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, init);
  } catch {
    throw new ApiError(
      "Cannot reach the server. Is the backend running?",
      0,
      null,
    );
  }

  if (!res.ok) {
    let body: Partial<ApiErrorBody> = {};
    try {
      body = await res.json();
    } catch {
      // The response was not JSON (for example when the proxy cannot reach the backend)
    }
    throw new ApiError(
      describeDetail(body.detail, `Request failed (${res.status})`),
      res.status,
      body.detail ?? null,
    );
  }

  return (await res.json()) as T;
}

/* ---------- Endpoints (only the ones the backend really has) ---------- */

export function getSalesSummary() {
  return request<SalesSummary>("/sales/summary");
}

export function getDailySales() {
  return request<DailySalesResponse>("/sales/daily");
}

export function getTopProducts(limit = 10) {
  return request<TopProductsResponse>(`/sales/top-products?limit=${limit}`);
}

export function getProductDetails(stockCode: string) {
  return request<ProductDetails>(
    `/sales/products/${encodeURIComponent(stockCode)}`,
  );
}

export function getProductDemand(stockCode: string) {
  return request<ProductDemand>(
    `/sales/products/${encodeURIComponent(stockCode)}/demand`,
  );
}

export function uploadSales(file: File) {
  const body = new FormData();
  body.append("file", file);
  return request<UploadResponse>("/sales/upload", { method: "POST", body });
}