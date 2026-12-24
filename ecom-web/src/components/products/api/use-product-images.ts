"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import type {
  CreateProductImagePayload,
  CreateVariantImagePayload,
} from "@/src/types";
import { productImageApi, variantImageApi } from "./product-api";

export function useProductImages(productId: string) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.PRODUCT_IMAGES.BY_PRODUCT(productId),
    queryFn: async () => {
      const res = await productImageApi.getByProduct(productId);
      return res.data;
    },
    enabled: Boolean(productId),
  });
}

export function useCreateProductImage(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProductImagePayload) =>
      productImageApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.PRODUCT_IMAGES.BY_PRODUCT(productId),
      });
    },
  });
}

export function useDeleteProductImage(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productImageApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.PRODUCT_IMAGES.BY_PRODUCT(productId),
      });
    },
  });
}

export function useVariantImages(variantId: string) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.VARIANT_IMAGES.BY_VARIANT(variantId),
    queryFn: async () => {
      const res = await variantImageApi.getByVariant(variantId);
      return res.data;
    },
    enabled: Boolean(variantId),
  });
}

export function useCreateVariantImage(variantId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateVariantImagePayload) =>
      variantImageApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.VARIANT_IMAGES.BY_VARIANT(variantId),
      });
    },
  });
}

export function useDeleteVariantImage(variantId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => variantImageApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.VARIANT_IMAGES.BY_VARIANT(variantId),
      });
    },
  });
}
