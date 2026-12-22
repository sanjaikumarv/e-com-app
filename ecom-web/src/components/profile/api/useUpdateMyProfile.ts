'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/src/constants';
import { updater } from '@/src/lib';
import type {
  ApiResponse,
  UpdateProfilePayload,
  UserProfileResponse,
} from '@/src/types';

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<UserProfileResponse>,
    Error,
    UpdateProfilePayload
  >({
    mutationFn: (payload) =>
      updater<UpdateProfilePayload, UserProfileResponse>(
        API_ENDPOINTS.USERS.ME_PROFILE,
        payload,
      ),
    onSuccess: (response) => {
      queryClient.setQueryData(QUERY_KEYS.USERS.ME_PROFILE, response);
    },
  });
}
