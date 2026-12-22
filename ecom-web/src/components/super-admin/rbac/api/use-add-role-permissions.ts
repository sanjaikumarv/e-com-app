'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type {
  AddRolePermissionsPayload,
  ApiResponse,
  RolePermissionsResponse,
} from '@/src/types';

export interface AddRolePermissionsInput {
  roleId: string;
  payload: AddRolePermissionsPayload;
}

export function useAddRolePermissions() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<RolePermissionsResponse>,
    Error,
    AddRolePermissionsInput
  >({
    mutationFn: ({ roleId, payload }) =>
      mutator<AddRolePermissionsPayload, RolePermissionsResponse>(
        API_ENDPOINTS.ROLES.PERMISSIONS(roleId),
        payload,
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ROLES.PERMISSIONS(variables.roleId),
      });
    },
  });
}
