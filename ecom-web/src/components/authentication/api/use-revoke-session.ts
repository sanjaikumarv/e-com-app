'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { deleter } from '@/src/lib';
import type { ApiResponse, RevokedSessionsResponse } from '@/src/types';

export function useRevokeSession() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<RevokedSessionsResponse>, Error, string>({
    mutationFn: (sessionId) =>
      deleter<RevokedSessionsResponse>(
        API_ENDPOINTS.AUTH.SESSION_BY_ID(sessionId),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.AUTH.SESSIONS,
      });
    },
  });
}
