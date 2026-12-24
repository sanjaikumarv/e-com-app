import { useState } from "react";

export interface PaginationMeta {
  per_page: number;
  page: number;
  found: number;
  total: number;
  total_pages: number;
}

export function usePagination(per_page?: number) {
  const [paginationMeta, setPaginationMeta] = useState<PaginationMeta>({
    per_page: per_page || 10,
    page: 1,
    found: 0,
    total: 0,
    total_pages: 0,
  });

  const getPaginationData = (data: PaginationMeta) => {
    return {
      ...data,
      total_pages: Math.ceil(data.total / data.per_page),
    };
  };

  const incrementPagination = (data: PaginationMeta, count?: number) => {
    return {
      ...data,
      total: Number(data.total) + (count ?? 1),
      total_pages: Math.ceil(
        (Number(data.total) + (count ?? 1)) / data.per_page,
      ),
    };
  };

  const decrementPagination = (data: PaginationMeta) => {
    return {
      ...data,
      total: Number(data.total) - 1,
      total_pages: Math.ceil((Number(data.total) - 1) / data.per_page),
    };
  };

  return {
    paginationMeta,
    setPaginationMeta,
    getPaginationData,
    incrementPagination,
    decrementPagination,
  };
}

export function upsertItemInList<T extends { id: string }>(
  list: T[] | undefined,
  item: T,
  prepend = true,
): T[] {
  if (!list) return [item];
  const exists = list.some((existing) => existing.id === item.id);
  if (exists) {
    return list.map((existing) => (existing.id === item.id ? item : existing));
  }
  return prepend ? [item, ...list] : [...list, item];
}

export function removeItemFromList<T extends { id: string }>(
  list: T[] | undefined,
  id: string,
): T[] {
  if (!list) return [];
  return list.filter((item) => item.id !== id);
}

export function applyPaginatedCreate<T extends { id: string }>(
  current: { items: T[]; total: number; page: number; limit: number; totalPages: number } | undefined,
  created: T,
) {
  if (!current) return current;
  const total = current.total + 1;
  return {
    ...current,
    items: [created, ...current.items].slice(0, current.limit),
    total,
    totalPages: Math.ceil(total / current.limit),
  };
}

export function applyPaginatedUpdate<T extends { id: string }>(
  current: { items: T[]; total: number; page: number; limit: number; totalPages: number } | undefined,
  updated: T,
) {
  if (!current) return current;
  return {
    ...current,
    items: current.items.map((item) => (item.id === updated.id ? updated : item)),
  };
}

export function applyPaginatedDelete<T extends { id: string }>(
  current: { items: T[]; total: number; page: number; limit: number; totalPages: number } | undefined,
  id: string,
) {
  if (!current) return current;
  const total = Math.max(0, current.total - 1);
  return {
    ...current,
    items: current.items.filter((item) => item.id !== id),
    total,
    totalPages: Math.ceil(total / current.limit),
  };
}
