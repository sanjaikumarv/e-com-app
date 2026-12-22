'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type {
  ApiResponse,
  ScopeQuery,
  UserPermissionsResponse,
} from '@/src/types';

export function useUserPermissions(
  userId: string | null,
  scope: ScopeQuery = {},
) {
  const scopeType = scope.scopeType ?? 'GLOBAL';
  return useQuery<ApiResponse<UserPermissionsResponse>>({
    queryKey: QUERY_KEYS.USERS.USER_PERMISSIONS(
      userId ?? '',
      scopeType,
      scope.scopeId,
    ),
    queryFn: () =>
      fetcher<UserPermissionsResponse>(
        API_ENDPOINTS.USERS.USER_PERMISSIONS(userId ?? ''),
        {
          params: {
            scopeType,
            ...(scope.scopeId ? { scopeId: scope.scopeId } : {}),
          },
        },
      ),
    enabled: Boolean(userId),
  });
}
