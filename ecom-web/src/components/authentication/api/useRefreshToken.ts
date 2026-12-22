'use client';

import { useMutation } from '@tanstack/react-query';
import { makeSessionRefreshWithPayload } from '@/src/lib';
import type { AuthTokensResponse } from '@/src/types';

export function useRefreshToken() {
  return useMutation<AuthTokensResponse | null, Error, void>({
    mutationFn: () => makeSessionRefreshWithPayload(),
  });
}
