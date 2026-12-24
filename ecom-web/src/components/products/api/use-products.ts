"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import {
  applyPaginatedCreate,
  applyPaginatedDelete,
  applyPaginatedUpdate,
} from "@/src/hooks";
import type {
  CreateProductPayload,
  ListProductsParams,
  PaginatedResponse,
  Product,
  UpdateProductPayload,
} from "@/src/types";
import { productApi } from "./product-api";

export function useProductsList(params: ListProductsParams = {}) {
  const encodedQuery = JSON.stringify(params);
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.LIST(encodedQuery),
    queryFn: async () => {
      const res = await productApi.listProducts(params);
      return res.data;
    },
  });
}

export function useProductDetail(id: string) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.DETAIL(id),
    queryFn: async () => {
      const res = await productApi.getProductById(id);
      return res.data;
    },
    enabled: Boolean(id),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProductPayload) =>
      productApi.createProduct(payload),
    onSuccess: (res) => {
      const created = res.data;
      if (!created) return;
      queryClient.setQueriesData<PaginatedResponse<Product>>(
        { queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.ALL },
        (old) => applyPaginatedCreate(old, created),
      );
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProductPayload }) =>
      productApi.updateProduct(id, payload),
    onSuccess: (res) => {
      const updated = res.data;
      if (!updated) return;
      queryClient.setQueriesData<PaginatedResponse<Product>>(
        { queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.ALL },
        (old) => applyPaginatedUpdate(old, updated),
      );
      queryClient.setQueryData(
        PRODUCT_QUERY_KEYS.PRODUCTS.DETAIL(updated.id),
        updated,
      );
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productApi.deleteProduct(id),
    onSuccess: (_res, id) => {
      queryClient.setQueriesData<PaginatedResponse<Product>>(
        { queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.ALL },
        (old) => applyPaginatedDelete(old, id),
      );
    },
  });
}
