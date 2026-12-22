'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type {
  ApiResponse,
  AssignUserPermissionPayload,
  UserPermissionsResponse,
} from '@/src/types';

export interface AssignUserPermissionInput {
  userId: string;
  payload: AssignUserPermissionPayload;
}

export function useAssignUserPermission() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<UserPermissionsResponse>,
    Error,
    AssignUserPermissionInput
  >({
    mutationFn: ({ userId, payload }) =>
      mutator<AssignUserPermissionPayload, UserPermissionsResponse>(
        API_ENDPOINTS.USERS.USER_PERMISSIONS(userId),
        payload,
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ['users', variables.userId, 'permissions'],
      });
    },
  });
}
