"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCT_QUERY_KEYS } from "@/src/constants";
import { removeItemFromList, upsertItemInList } from "@/src/hooks";
import type {
  Attribute,
  AttributeValue,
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
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<Attribute[]>(
        PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL,
        (old) => upsertItemInList(old, { ...res.data, values: res.data.values ?? [] }),
      );
    },
  });
}

export function useUpdateAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAttributePayload }) =>
      attributeApi.updateAttribute(id, payload),
    onSuccess: (res) => {
      if (!res.data) return;
      queryClient.setQueryData<Attribute[]>(
        PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL,
        (old) => upsertItemInList(old, res.data),
      );
    },
  });
}

export function useDeleteAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => attributeApi.deleteAttribute(id),
    onSuccess: (_res, id) => {
      queryClient.setQueryData<Attribute[]>(
        PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL,
        (old) => removeItemFromList(old, id),
      );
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
    onSuccess: (res, variables) => {
      if (!res.data) return;
      queryClient.setQueryData<Attribute[]>(
        PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL,
        (old) => {
          if (!old) return old;
          return old.map((attr) =>
            attr.id === variables.id
              ? { ...attr, values: [...(attr.values ?? []), res.data] }
              : attr,
          );
        },
      );
    },
  });
}

export function syncAttributeValuesToCache(
  queryClient: ReturnType<typeof useQueryClient>,
  entries: Array<{
    attribute?: Attribute | null;
    attributeValue?: (AttributeValue & { attribute?: Attribute }) | null;
  }>,
) {
  queryClient.setQueryData<Attribute[]>(
    PRODUCT_QUERY_KEYS.ATTRIBUTES.ALL,
    (old) => {
      if (!old) return old;
      let next = [...old];

      for (const entry of entries) {
        const av = entry.attributeValue;
        const attr = av?.attribute ?? entry.attribute;
        if (!attr) continue;

        const existingIndex = next.findIndex((a) => a.id === attr.id);
        if (existingIndex === -1) {
          next = [
            ...next,
            {
              ...attr,
              values: av
                ? [
                    {
                      id: av.id,
                      attributeId: av.attributeId,
                      value: av.value,
                      displayValue: av.displayValue,
                      sortOrder: av.sortOrder,
                    },
                  ]
                : [],
            },
          ];
        } else if (av) {
          const target = next[existingIndex];
          const existingValues = target.values ?? [];
          if (!existingValues.some((v) => v.id === av.id)) {
            next[existingIndex] = {
              ...target,
              values: [
                ...existingValues,
                {
                  id: av.id,
                  attributeId: av.attributeId,
                  value: av.value,
                  displayValue: av.displayValue,
                  sortOrder: av.sortOrder,
                },
              ],
            };
          }
        }
      }

      return next;
    },
  );
}
