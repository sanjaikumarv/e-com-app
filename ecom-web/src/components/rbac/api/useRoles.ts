'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type { ApiResponse, Role } from '@/src/types';

export function useRoles(enabled = true) {
  return useQuery<ApiResponse<Role[]>>({
    queryKey: QUERY_KEYS.ROLES.LIST,
    queryFn: () => fetcher<Role[]>(API_ENDPOINTS.ROLES.ROOT),
    enabled,
  });
}
