'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type {
  ApiResponse,
  CreatePermissionPayload,
  Permission,
} from '@/src/types';

export function useCreatePermission() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<Permission>, Error, CreatePermissionPayload>({
    mutationFn: (payload) =>
      mutator<CreatePermissionPayload, Permission>(
        API_ENDPOINTS.PERMISSIONS.ROOT,
        payload,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.PERMISSIONS.LIST,
      });
    },
  });
}
