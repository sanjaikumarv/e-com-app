'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type { ApiResponse, RevokedSessionsResponse } from '@/src/types';

export function useLogoutOtherDevices() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<RevokedSessionsResponse>, Error, void>({
    mutationFn: () =>
      mutator<Record<string, never>, RevokedSessionsResponse>(
        API_ENDPOINTS.AUTH.LOGOUT_OTHER_DEVICES,
        {},
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.AUTH.SESSIONS,
      });
    },
  });
}
