"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import { removeItemFromList, upsertItemInList } from "@/src/hooks";
import type { Brand, CreateBrandPayload, UpdateBrandPayload } from "@/src/types";
import { brandApi } from "./product-api";

export function useAllBrands() {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.BRANDS.ALL,
    queryFn: async () => {
      const res = await brandApi.getAllBrands();
      return res.data;
    },
  });
}

export function useCreateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBrandPayload) => brandApi.createBrand(payload),
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<Brand[]>(PRODUCT_QUERY_KEYS.BRANDS.ALL, (old) =>
        upsertItemInList(old, res.data),
      );
    },
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBrandPayload }) =>
      brandApi.updateBrand(id, payload),
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<Brand[]>(PRODUCT_QUERY_KEYS.BRANDS.ALL, (old) =>
        upsertItemInList(old, res.data),
      );
    },
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandApi.deleteBrand(id),
    onSuccess: (_res, id) => {
      queryClient.setQueryData<Brand[]>(PRODUCT_QUERY_KEYS.BRANDS.ALL, (old) =>
        removeItemFromList(old, id),
      );
    },
  });
}
