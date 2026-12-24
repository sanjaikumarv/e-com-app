"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import type {
  CreateProductPayload,
  ListProductsParams,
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.ALL });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProductPayload }) =>
      productApi.updateProduct(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.ALL });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productApi.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.PRODUCTS.ALL });
    },
  });
}
