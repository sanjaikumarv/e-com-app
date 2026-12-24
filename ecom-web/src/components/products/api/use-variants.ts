"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import { removeItemFromList, upsertItemInList } from "@/src/hooks";
import type {
  AssignVariantAttributePayload,
  CreateVariantPayload,
  CreateVariantPricePayload,
  ProductVariant,
  UpdateVariantPayload,
  VariantPrice,
} from "@/src/types";
import { variantApi, variantPriceApi } from "./product-api";
import { syncAttributeValuesToCache } from "./use-attributes";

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
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<ProductVariant[]>(
        PRODUCT_QUERY_KEYS.VARIANTS.BY_PRODUCT(productId),
        (old) => upsertItemInList(old, res.data),
      );
      if (res.data.attributeValues?.length) {
        syncAttributeValuesToCache(queryClient, res.data.attributeValues);
      }
    },
  });
}

export function useUpdateVariant(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateVariantPayload }) =>
      variantApi.update(id, payload),
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<ProductVariant[]>(
        PRODUCT_QUERY_KEYS.VARIANTS.BY_PRODUCT(productId),
        (old) => upsertItemInList(old, res.data),
      );
      if (res.data.attributeValues?.length) {
        syncAttributeValuesToCache(queryClient, res.data.attributeValues);
      }
    },
  });
}

export function useDeleteVariant(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => variantApi.delete(id),
    onSuccess: (_res, id) => {
      queryClient.setQueryData<ProductVariant[]>(
        PRODUCT_QUERY_KEYS.VARIANTS.BY_PRODUCT(productId),
        (old) => removeItemFromList(old, id),
      );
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
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<VariantPrice[]>(
        PRODUCT_QUERY_KEYS.VARIANT_PRICES.BY_PRODUCT(productId),
        (old) => upsertItemInList(old, res.data),
      );
    },
  });
}

export function useDeleteVariantPrice(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => variantPriceApi.delete(id),
    onSuccess: (_res, id) => {
      queryClient.setQueryData<VariantPrice[]>(
        PRODUCT_QUERY_KEYS.VARIANT_PRICES.BY_PRODUCT(productId),
        (old) => removeItemFromList(old, id),
      );
    },
  });
}

export function useAssignVariantAttribute(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      variantId,
      payload,
    }: {
      variantId: string;
      payload: AssignVariantAttributePayload;
    }) => variantApi.assignAttribute(variantId, payload),
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<ProductVariant[]>(
        PRODUCT_QUERY_KEYS.VARIANTS.BY_PRODUCT(productId),
        (old) => upsertItemInList(old, res.data),
      );
      if (res.data.attributeValues?.length) {
        syncAttributeValuesToCache(queryClient, res.data.attributeValues);
      }
    },
  });
}

export function useRemoveVariantAttribute(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      variantId,
      attributeValueId,
    }: {
      variantId: string;
      attributeValueId: string;
    }) => variantApi.removeAttribute(variantId, attributeValueId),
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<ProductVariant[]>(
        PRODUCT_QUERY_KEYS.VARIANTS.BY_PRODUCT(productId),
        (old) => upsertItemInList(old, res.data),
      );
      if (res.data.attributeValues?.length) {
        syncAttributeValuesToCache(queryClient, res.data.attributeValues);
      }
    },
  });
}
