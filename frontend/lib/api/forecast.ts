"use client";

import { useQuery } from "@tanstack/react-query";
import { request } from "./client";
import type { ProductForecast } from "./forecast-types";

export function getProductForecast(stockCode: string, currentStock: number) {
  return request<ProductForecast>(
    `/sales/products/${encodeURIComponent(stockCode)}/forecast?current_stock=${currentStock}`,
  );
}

/** Runs only when a current stock value has been submitted. */
export function useProductForecast(
  stockCode: string | null,
  currentStock: number | null,
) {
  return useQuery({
    queryKey: ["sales", "forecast", stockCode, currentStock],
    queryFn: () => getProductForecast(stockCode as string, currentStock as number),
    enabled: !!stockCode && currentStock !== null,
    retry: false, // training is heavy: do not repeat a failed request automatically
    staleTime: 5 * 60_000,
  });
}