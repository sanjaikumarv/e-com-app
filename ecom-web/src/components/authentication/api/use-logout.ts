'use client';

import { useMutation } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type { ApiResponse, MessageResponse } from '@/src/types';

export function useLogout() {
  return useMutation<ApiResponse<MessageResponse>, Error, void>({
    mutationFn: () =>
      mutator<Record<string, never>, MessageResponse>(
        API_ENDPOINTS.AUTH.LOGOUT,
        {},
      ),
  });
}
