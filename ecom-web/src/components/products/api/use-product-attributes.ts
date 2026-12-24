"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import type {
  CreateProductAttributePayload,
  CreateProductStatusPayload,
} from "@/src/types";
import { productAttributeApi, productStatusApi } from "./product-api";

export function useProductAttributes(productId: string) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.PRODUCT_ATTRIBUTES.BY_PRODUCT(productId),
    queryFn: async () => {
      const res = await productAttributeApi.getByProduct(productId);
      return res.data;
    },
    enabled: Boolean(productId),
  });
}

export function useCreateProductAttribute(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProductAttributePayload) =>
      productAttributeApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.PRODUCT_ATTRIBUTES.BY_PRODUCT(productId),
      });
    },
  });
}

export function useDeleteProductAttribute(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productAttributeApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.PRODUCT_ATTRIBUTES.BY_PRODUCT(productId),
      });
    },
  });
}

export function useProductStatuses(productId: string) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.PRODUCT_STATUSES.BY_PRODUCT(productId),
    queryFn: async () => {
      const res = await productStatusApi.getByProduct(productId);
      return res.data;
    },
    enabled: Boolean(productId),
  });
}

export function useCreateProductStatus(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProductStatusPayload) =>
      productStatusApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCT_QUERY_KEYS.PRODUCT_STATUSES.BY_PRODUCT(productId),
      });
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.ALL });
    },
  });
}
