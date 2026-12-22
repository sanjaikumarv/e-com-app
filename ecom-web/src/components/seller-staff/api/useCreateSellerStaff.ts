'use client';

import { useMutation } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type {
  ApiResponse,
  CreatedStaffResponse,
  CreateSellerStaffPayload,
} from '@/src/types';

export function useCreateSellerStaff() {
  return useMutation<
    ApiResponse<CreatedStaffResponse>,
    Error,
    CreateSellerStaffPayload
  >({
    mutationFn: (payload) =>
      mutator<CreateSellerStaffPayload, CreatedStaffResponse>(
        API_ENDPOINTS.AUTH.CREATE_SELLER_STAFF,
        payload,
      ),
  });
}
