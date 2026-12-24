'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type {
  ApiResponse,
  PaginatedSessionsResponse,
  RevokedSessionsResponse,
} from '@/src/types';

export function useLogoutOtherDevices(currentSessionId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<RevokedSessionsResponse>, Error, void>({
    mutationFn: () =>
      mutator<Record<string, never>, RevokedSessionsResponse>(
        API_ENDPOINTS.AUTH.LOGOUT_OTHER_DEVICES,
        {},
      ),
    onSuccess: () => {
      queryClient.setQueriesData<ApiResponse<PaginatedSessionsResponse>>(
        { queryKey: QUERY_KEYS.AUTH.SESSIONS },
        (old) => {
          if (!old?.data) return old;
          const items = currentSessionId
            ? old.data.items.filter((s) => s.id === currentSessionId)
            : [];
          const total = items.length;
          const perPage = old.data.pagination.per_page || 10;
          return {
            ...old,
            data: {
              items,
              pagination: {
                ...old.data.pagination,
                page: 1,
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
