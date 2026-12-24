"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import {
  applyPaginatedUpdate,
  removeItemFromList,
  upsertItemInList,
} from "@/src/hooks";
import type {
  CreateProductAttributePayload,
  CreateProductStatusPayload,
  PaginatedResponse,
  Product,
  ProductAttribute,
  ProductStatusHistory,
} from "@/src/types";
import { productAttributeApi, productStatusApi } from "./product-api";
import { syncAttributeValuesToCache } from "./use-attributes";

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
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<ProductAttribute[]>(
        PRODUCT_QUERY_KEYS.PRODUCT_ATTRIBUTES.BY_PRODUCT(productId),
        (old) => upsertItemInList(old, res.data),
      );
      syncAttributeValuesToCache(queryClient, [res.data]);
    },
  });
}

export function useDeleteProductAttribute(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productAttributeApi.delete(id),
    onSuccess: (_res, id) => {
      queryClient.setQueryData<ProductAttribute[]>(
        PRODUCT_QUERY_KEYS.PRODUCT_ATTRIBUTES.BY_PRODUCT(productId),
        (old) => removeItemFromList(old, id),
      );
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
    onSuccess: (res, variables) => {
      if (res.data) {
        queryClient.setQueryData<ProductStatusHistory[]>(
          PRODUCT_QUERY_KEYS.PRODUCT_STATUSES.BY_PRODUCT(productId),
          (old) => upsertItemInList(old, res.data),
        );
      }
      queryClient.setQueriesData<PaginatedResponse<Product>>(
        { queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.ALL },
        (old) => {
          if (!old) return old;
          const target = old.data.find((p) => p.id === productId);
          if (!target) return old;
          return applyPaginatedUpdate(old, {
            ...target,
            status: variables.status,
          });
        },
      );
    },
  });
}
