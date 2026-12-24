"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import type {
  CreateVariantPayload,
  CreateVariantPricePayload,
  UpdateVariantPayload,
} from "@/src/types";
import { variantApi, variantPriceApi } from "./product-api";

export function useProductVariants(productId: string) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.VARIANTS.BY_PRODUCT(productId),
    queryFn: async () => {
      const res = await variantApi.getByProduct(productId);
      return res.data;
    },
    enabled: Boolean(productId),
  });
}

export function useCreateVariant(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateVariantPayload) => variantApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.VARIANTS.BY_PRODUCT(productId),
      });
    },
  });
}

export function useUpdateVariant(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateVariantPayload }) =>
      variantApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.VARIANTS.BY_PRODUCT(productId),
      });
    },
  });
}

export function useDeleteVariant(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => variantApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.VARIANTS.BY_PRODUCT(productId),
      });
    },
  });
}

export function useVariantPricesByProduct(productId: string) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.VARIANT_PRICES.BY_PRODUCT(productId),
    queryFn: async () => {
      const res = await variantPriceApi.getByProduct(productId);
      return res.data;
    },
    enabled: Boolean(productId),
  });
}

export function useCreateVariantPrice(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateVariantPricePayload) =>
      variantPriceApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.VARIANT_PRICES.BY_PRODUCT(productId),
      });
    },
  });
}

export function useDeleteVariantPrice(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => variantPriceApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.VARIANT_PRICES.BY_PRODUCT(productId),
      });
    },
  });
}
