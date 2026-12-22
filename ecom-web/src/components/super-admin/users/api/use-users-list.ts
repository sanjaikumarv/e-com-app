'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type {
  ApiResponse,
  ListUsersQuery,
  PaginatedUsersResponse,
} from '@/src/types';
import { buildEncodedQueryString } from '@/src/utils';

export function useUsersList(query: ListUsersQuery, enabled = true) {
  const encodedQuery = buildEncodedQueryString({
    page: query.page,
    limit: query.limit,
    search: query.search,
    role: query.role,
    status: query.status,
    isEmailVerified: query.isEmailVerified,
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  });

  const url = encodedQuery
    ? `${API_ENDPOINTS.USERS.ROOT}?${encodedQuery}`
    : API_ENDPOINTS.USERS.ROOT;

  return useQuery<ApiResponse<PaginatedUsersResponse>>({
    queryKey: QUERY_KEYS.USERS.LIST(encodedQuery),
    queryFn: ({ signal }) =>
      fetcher<PaginatedUsersResponse>(url, { signal }),
    enabled,
  });
}
