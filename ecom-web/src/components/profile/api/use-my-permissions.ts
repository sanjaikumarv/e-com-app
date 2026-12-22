'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type {
  ApiResponse,
  ScopeQuery,
  UserPermissionsResponse,
} from '@/src/types';

export function useMyPermissions(scope: ScopeQuery = {}, enabled = true) {
  const scopeType = scope.scopeType ?? 'GLOBAL';
  return useQuery<ApiResponse<UserPermissionsResponse>>({
    queryKey: QUERY_KEYS.USERS.ME_PERMISSIONS(scopeType, scope.scopeId),
    queryFn: () =>
      fetcher<UserPermissionsResponse>(API_ENDPOINTS.USERS.ME_PERMISSIONS, {
        params: {
          scopeType,
          ...(scope.scopeId ? { scopeId: scope.scopeId } : {}),
        },
      }),
    enabled,
  });
}
