'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type { ApiResponse, RolePermissionsResponse } from '@/src/types';

export function useRolePermissions(roleId: string | null) {
  return useQuery<ApiResponse<RolePermissionsResponse>>({
    queryKey: QUERY_KEYS.ROLES.PERMISSIONS(roleId ?? ''),
    queryFn: () =>
      fetcher<RolePermissionsResponse>(
        API_ENDPOINTS.ROLES.PERMISSIONS(roleId ?? ''),
      ),
    enabled: Boolean(roleId),
  });
}
