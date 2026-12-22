'use client';

import { useMutation } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type { ApiResponse, RevokedSessionsResponse } from '@/src/types';

export function useLogoutAllDevices() {
  return useMutation<ApiResponse<RevokedSessionsResponse>, Error, void>({
    mutationFn: () =>
      mutator<Record<string, never>, RevokedSessionsResponse>(
        API_ENDPOINTS.AUTH.LOGOUT_ALL_DEVICES,
        {},
      ),
  });
}
