'use client';

import { useCallback, useMemo, useState } from 'react';
import { useAuth } from '@/src/contexts';
import type { ListSessionsQuery } from '@/src/types';
import { getApiErrorMessage } from '@/src/utils';
import {
  useLogoutOtherDevices,
  useRevokeSession,
  useSessions,
} from '../api';

export function useSessionsState() {
  const { sessionId: currentSessionId, logoutAllDevices, logout } = useAuth();
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const query = useMemo<ListSessionsQuery>(
    () => ({ page, limit }),
    [page, limit],
  );

  const sessionsQuery = useSessions(query);
  const revokeMutation = useRevokeSession();
  const logoutOthersMutation = useLogoutOtherDevices(currentSessionId);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleRevokeSession = useCallback(
    async (targetSessionId: string) => {
      setFeedback(null);
      setRevokingId(targetSessionId);
      try {
        if (targetSessionId === currentSessionId) {
          await logout();
          return;
        }
        const response = await revokeMutation.mutateAsync(targetSessionId);
        setFeedback({ type: 'success', message: response.message });
      } catch (error) {
        setFeedback({ type: 'error', message: getApiErrorMessage(error) });
      } finally {
        setRevokingId(null);
      }
    },
    [currentSessionId, logout, revokeMutation],
  );

  const handleLogoutOtherDevices = useCallback(async () => {
    setFeedback(null);
    try {
      const response = await logoutOthersMutation.mutateAsync();
      setPage(1);
      setFeedback({
        type: 'success',
        message: `${response.message} (${response.data.revokedSessions} session(s) closed).`,
      });
    } catch (error) {
      setFeedback({ type: 'error', message: getApiErrorMessage(error) });
    }
  }, [logoutOthersMutation]);

  return {
    sessions: sessionsQuery.data?.data?.items ?? [],
    pagination: sessionsQuery.data?.data?.pagination,
    currentSessionId,
    isLoading: sessionsQuery.isLoading || sessionsQuery.isFetching,
    isLoggingOutOthers: logoutOthersMutation.isPending,
    revokingId,
    feedback,
    setPage,
    refetch: sessionsQuery.refetch,
    handleRevokeSession,
    handleLogoutOtherDevices,
    handleLogoutAllDevices: logoutAllDevices,
  };
}
