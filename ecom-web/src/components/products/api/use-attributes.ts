"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import type {
  CreateAttributePayload,
  CreateAttributeValuePayload,
  UpdateAttributePayload,
} from "@/src/types";
import { attributeApi } from "./product-api";

export function useAllAttributes() {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL,
    queryFn: async () => {
      const res = await attributeApi.getAllAttributes();
      return res.data;
    },
  });
}

export function useCreateAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAttributePayload) =>
      attributeApi.createAttribute(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL });
    },
  });
}

export function useUpdateAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAttributePayload }) =>
      attributeApi.updateAttribute(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL });
    },
  });
}

export function useDeleteAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => attributeApi.deleteAttribute(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL });
    },
  });
}

export function useAddAttributeValue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: CreateAttributeValuePayload;
    }) => attributeApi.addAttributeValue(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL });
    },
  });
}
