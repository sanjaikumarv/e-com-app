'use client';

import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { fetcher } from '@/src/lib';
import type { ApiResponse, UserProfileResponse } from '@/src/types';

export function useMyProfile(enabled = true) {
  return useQuery<ApiResponse<UserProfileResponse>>({
    queryKey: QUERY_KEYS.USERS.ME_PROFILE,
    queryFn: () => fetcher<UserProfileResponse>(API_ENDPOINTS.USERS.ME_PROFILE),
    enabled,
  });
}
