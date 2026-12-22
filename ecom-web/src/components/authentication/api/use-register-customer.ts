'use client';

import { useMutation } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type {
  ApiResponse,
  AuthTokensResponse,
  RegisterPayload,
} from '@/src/types';

export function useRegisterCustomer() {
  return useMutation<ApiResponse<AuthTokensResponse>, Error, RegisterPayload>({
    mutationFn: (payload) =>
      mutator<RegisterPayload, AuthTokensResponse>(
        API_ENDPOINTS.AUTH.REGISTER_CUSTOMER,
        payload,
      ),
  });
}
