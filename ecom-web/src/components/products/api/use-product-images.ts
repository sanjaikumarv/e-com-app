"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import { removeItemFromList, upsertItemInList } from "@/src/hooks";
import type {
  CreateProductImagePayload,
  CreateVariantImagePayload,
  ProductImage,
  VariantImage,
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
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<ProductImage[]>(
        PRODUCT_QUERY_KEYS.PRODUCT_IMAGES.BY_PRODUCT(productId),
        (old) => upsertItemInList(old, res.data),
      );
    },
  });
}

export function useDeleteProductImage(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productImageApi.delete(id),
    onSuccess: (_res, id) => {
      queryClient.setQueryData<ProductImage[]>(
        PRODUCT_QUERY_KEYS.PRODUCT_IMAGES.BY_PRODUCT(productId),
        (old) => removeItemFromList(old, id),
      );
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
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<VariantImage[]>(
        PRODUCT_QUERY_KEYS.VARIANT_IMAGES.BY_VARIANT(variantId),
        (old) => upsertItemInList(old, res.data),
      );
    },
  });
}

export function useDeleteVariantImage(variantId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => variantImageApi.delete(id),
    onSuccess: (_res, id) => {
      queryClient.setQueryData<VariantImage[]>(
        PRODUCT_QUERY_KEYS.VARIANT_IMAGES.BY_VARIANT(variantId),
        (old) => removeItemFromList(old, id),
      );
    },
  });
}
