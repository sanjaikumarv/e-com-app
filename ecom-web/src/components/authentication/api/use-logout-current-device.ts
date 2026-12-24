'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { removeItemFromList } from '@/src/hooks';
import { mutator } from '@/src/lib';
import type {
  ApiResponse,
  LogoutCurrentDevicePayload,
  PaginatedSessionsResponse,
  RevokedSessionsResponse,
} from '@/src/types';

export function useLogoutCurrentDevice() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<RevokedSessionsResponse>,
    Error,
    LogoutCurrentDevicePayload
  >({
    mutationFn: (payload) =>
      mutator<LogoutCurrentDevicePayload, RevokedSessionsResponse>(
        API_ENDPOINTS.AUTH.LOGOUT_CURRENT_DEVICE,
        payload,
      ),
    onSuccess: (_response, payload) => {
      queryClient.setQueriesData<ApiResponse<PaginatedSessionsResponse>>(
        { queryKey: QUERY_KEYS.AUTH.SESSIONS },
        (old) => {
          if (!old?.data) return old;
          const items = payload.sessionId
            ? removeItemFromList(old.data.items, payload.sessionId)
            : payload.deviceId
              ? old.data.items.filter((s) => s.deviceId !== payload.deviceId)
              : [];
          const total = Math.max(
            0,
            old.data.pagination.total - (old.data.items.length - items.length),
          );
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
