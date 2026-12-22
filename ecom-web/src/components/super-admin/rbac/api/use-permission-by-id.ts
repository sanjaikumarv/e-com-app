'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type { ApiResponse, Permission } from '@/src/types';

export function usePermissionById(id: string | null) {
  return useQuery<ApiResponse<Permission>>({
    queryKey: QUERY_KEYS.PERMISSIONS.DETAIL(id ?? ''),
    queryFn: () =>
      fetcher<Permission>(API_ENDPOINTS.PERMISSIONS.BY_ID(id ?? '')),
    enabled: Boolean(id),
  });
}
