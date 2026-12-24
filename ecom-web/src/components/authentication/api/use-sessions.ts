'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type {
  ApiResponse,
  ListSessionsQuery,
  PaginatedSessionsResponse,
} from '@/src/types';
import { buildEncodedQueryString } from '@/src/utils';

export function useSessions(
  query: ListSessionsQuery = { page: 1, limit: 10 },
  enabled = true,
) {
  const encodedQuery = buildEncodedQueryString({
    page: query.page,
    limit: query.limit,
  });
  const url = encodedQuery
    ? `${API_ENDPOINTS.AUTH.SESSIONS}?${encodedQuery}`
    : API_ENDPOINTS.AUTH.SESSIONS;

  return useQuery<ApiResponse<PaginatedSessionsResponse>>({
    queryKey: QUERY_KEYS.AUTH.SESSIONS_LIST(encodedQuery),
    queryFn: ({ signal }) =>
      fetcher<PaginatedSessionsResponse>(url, { signal }),
    enabled,
  });
}
