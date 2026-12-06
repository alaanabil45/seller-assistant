"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getDailySales,
  getProductDemand,
  getProductDetails,
  getSalesSummary,
  getTopProducts,
  uploadSales,
} from "./client";

export function useSalesSummary() {
  return useQuery({
    queryKey: ["sales", "summary"],
    queryFn: getSalesSummary,
  });
}

export function useDailySales() {
  return useQuery({
    queryKey: ["sales", "daily"],
    queryFn: getDailySales,
  });
}

export function useTopProducts(limit = 10) {
  return useQuery({
    queryKey: ["sales", "top-products", limit],
    queryFn: () => getTopProducts(limit),
  });
}

export function useProductDetails(stockCode: string | null) {
  return useQuery({
    queryKey: ["sales", "product", stockCode],
    queryFn: () => getProductDetails(stockCode as string),
    enabled: !!stockCode,
  });
}

export function useProductDemand(stockCode: string | null) {
  return useQuery({
    queryKey: ["sales", "demand", stockCode],
    queryFn: () => getProductDemand(stockCode as string),
    enabled: !!stockCode,
  });
}

export function useUploadSales() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadSales,
    // New data arrived: refresh everything under "sales"
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["sales"] }),
  });
}