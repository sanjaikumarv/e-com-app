"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import { removeItemFromList, upsertItemInList } from "@/src/hooks";
import type {
  Category,
  CreateCategoryPayload,
  ListCategoriesParams,
  UpdateCategoryPayload,
} from "@/src/types";
import { categoryApi } from "./product-api";

export function useCategoriesList(params: ListCategoriesParams = {}) {
  const encodedQuery = JSON.stringify(params);
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.CATEGORIES.LIST(encodedQuery),
    queryFn: async () => {
      const res = await categoryApi.listCategories(params);
      return res.data;
    },
  });
}

export function useAllCategories() {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.CATEGORIES.ALL,
    queryFn: async () => {
      const res = await categoryApi.getAllCategories();
      return res.data;
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCategoryPayload) =>
      categoryApi.createCategory(payload),
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<Category[]>(
        PRODUCT_QUERY_KEYS.CATEGORIES.ALL,
        (old) => upsertItemInList(old, res.data),
      );
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCategoryPayload }) =>
      categoryApi.updateCategory(id, payload),
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<Category[]>(
        PRODUCT_QUERY_KEYS.CATEGORIES.ALL,
        (old) => upsertItemInList(old, res.data),
      );
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryApi.deleteCategory(id),
    onSuccess: (_res, id) => {
      queryClient.setQueryData<Category[]>(
        PRODUCT_QUERY_KEYS.CATEGORIES.ALL,
        (old) => removeItemFromList(old, id),
      );
    },
  });
}
