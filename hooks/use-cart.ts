"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export type CartQuote = {
  subtotal: string;
  discount: string;
  shipping: string;
  tax: string;
  grand: string;
  couponMessage: string | null;
};

export type CartView = {
  items: { id: string }[];
  quote: CartQuote;
};

export function cartQueryKey(delivery: "STANDARD" | "EXPRESS" = "STANDARD") {
  return ["cart", delivery] as const;
}

export function useCart(delivery: "STANDARD" | "EXPRESS" = "STANDARD") {
  return useQuery({
    queryKey: cartQueryKey(delivery),
    queryFn: () => api<CartView>(`/api/cart?delivery=${delivery}`),
  });
}

export function useInvalidateCart() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ["cart"] });
}
