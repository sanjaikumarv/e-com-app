'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type {
  ApiResponse,
  LogoutCurrentDevicePayload,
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
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.AUTH.SESSIONS,
      });
    },
  });
}
