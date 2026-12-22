'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type { ActiveSession, ApiResponse } from '@/src/types';

export function useSessions(enabled = true) {
  return useQuery<ApiResponse<ActiveSession[]>>({
    queryKey: QUERY_KEYS.AUTH.SESSIONS,
    queryFn: () => fetcher<ActiveSession[]>(API_ENDPOINTS.AUTH.SESSIONS),
    enabled,
  });
}
