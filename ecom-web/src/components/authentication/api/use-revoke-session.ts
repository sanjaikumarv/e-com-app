'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { removeItemFromList } from '@/src/hooks';
import { deleter } from '@/src/lib';
import type {
  ApiResponse,
  PaginatedSessionsResponse,
  RevokedSessionsResponse,
} from '@/src/types';

export function useRevokeSession() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<RevokedSessionsResponse>, Error, string>({
    mutationFn: (sessionId) =>
      deleter<RevokedSessionsResponse>(
        API_ENDPOINTS.AUTH.SESSION_BY_ID(sessionId),
      ),
    onSuccess: (_response, sessionId) => {
      queryClient.setQueriesData<ApiResponse<PaginatedSessionsResponse>>(
        { queryKey: QUERY_KEYS.AUTH.SESSIONS },
        (old) => {
          if (!old?.data) return old;
          const items = removeItemFromList(old.data.items, sessionId);
          const total = Math.max(0, old.data.pagination.total - 1);
          const perPage = old.data.pagination.per_page || 10;
          return {
            ...old,
            data: {
              items,
              pagination: {
                ...old.data.pagination,
                found: items.length,
                total,
                total_pages: Math.ceil(total / perPage),
              },
            },
          };
        },
      );
    },
  });
}
