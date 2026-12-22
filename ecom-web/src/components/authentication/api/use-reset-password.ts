'use client';

import { useMutation } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type {
  ApiResponse,
  MessageResponse,
  ResetPasswordPayload,
} from '@/src/types';

export function useResetPassword() {
  return useMutation<ApiResponse<MessageResponse>, Error, ResetPasswordPayload>(
    {
      mutationFn: (payload) =>
        mutator<ResetPasswordPayload, MessageResponse>(
          API_ENDPOINTS.AUTH.RESET_PASSWORD,
          payload,
        ),
    },
  );
}
