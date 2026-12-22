'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { updater } from '@/src/lib';
import type {
  ApiResponse,
  Permission,
  UpdatePermissionPayload,
} from '@/src/types';

export interface UpdatePermissionInput {
  id: string;
  payload: UpdatePermissionPayload;
}

export function useUpdatePermission() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<Permission>, Error, UpdatePermissionInput>({
    mutationFn: ({ id, payload }) =>
      updater<UpdatePermissionPayload, Permission>(
        API_ENDPOINTS.PERMISSIONS.BY_ID(id),
        payload,
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.PERMISSIONS.LIST,
      });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.PERMISSIONS.DETAIL(variables.id),
      });
    },
  });
}
