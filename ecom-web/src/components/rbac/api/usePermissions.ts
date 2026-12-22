'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type { ApiResponse, Permission } from '@/src/types';

export function usePermissions(enabled = true) {
  return useQuery<ApiResponse<Permission[]>>({
    queryKey: QUERY_KEYS.PERMISSIONS.LIST,
    queryFn: () => fetcher<Permission[]>(API_ENDPOINTS.PERMISSIONS.ROOT),
    enabled,
  });
}
