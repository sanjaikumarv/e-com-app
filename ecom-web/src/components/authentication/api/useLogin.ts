'use client';

import { useMutation } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type {
  ApiResponse,
  AuthTokensResponse,
  LoginPayload,
} from '@/src/types';

export function useLogin() {
  return useMutation<ApiResponse<AuthTokensResponse>, Error, LoginPayload>({
    mutationFn: (payload) =>
      mutator<LoginPayload, AuthTokensResponse>(
        API_ENDPOINTS.AUTH.LOGIN,
        payload,
      ),
  });
}
