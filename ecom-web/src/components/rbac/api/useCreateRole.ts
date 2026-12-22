'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { mutator } from '@/src/lib';
import type { ApiResponse, CreateRolePayload, Role } from '@/src/types';

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<Role>, Error, CreateRolePayload>({
    mutationFn: (payload) =>
      mutator<CreateRolePayload, Role>(API_ENDPOINTS.ROLES.ROOT, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ROLES.LIST });
    },
  });
}
