'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { deleter } from '@/src/lib';
import type { ApiResponse, RolePermissionsResponse } from '@/src/types';

export interface RemoveRolePermissionInput {
  roleId: string;
  permissionId: string;
}

export function useRemoveRolePermission() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<RolePermissionsResponse>,
    Error,
    RemoveRolePermissionInput
  >({
    mutationFn: ({ roleId, permissionId }) =>
      deleter<RolePermissionsResponse>(
        API_ENDPOINTS.ROLES.REMOVE_PERMISSION(roleId, permissionId),
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ROLES.PERMISSIONS(variables.roleId),
      });
    },
  });
}
