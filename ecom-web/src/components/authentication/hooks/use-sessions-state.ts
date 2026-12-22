'use client';

import { useCallback, useState } from 'react';
import { useAuth } from '@/src/contexts';
import { getApiErrorMessage } from '@/src/utils';
import {
  useLogoutOtherDevices,
  useRevokeSession,
  useSessions,
} from '../api';

export function useSessionsState() {
  const { sessionId: currentSessionId, logoutAllDevices, logout } = useAuth();
  const sessionsQuery = useSessions();
  const revokeMutation = useRevokeSession();
  const logoutOthersMutation = useLogoutOtherDevices();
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
      setFeedback({
        type: 'success',
        message: `${response.message} (${response.data.revokedSessions} session(s) closed).`,
      });
    } catch (error) {
      setFeedback({ type: 'error', message: getApiErrorMessage(error) });
    }
  }, [logoutOthersMutation]);

  return {
    sessions: sessionsQuery.data?.data ?? [],
    currentSessionId,
    isLoading: sessionsQuery.isLoading || sessionsQuery.isFetching,
    isLoggingOutOthers: logoutOthersMutation.isPending,
    revokingId,
    feedback,
    refetch: sessionsQuery.refetch,
    handleRevokeSession,
    handleLogoutOtherDevices,
    handleLogoutAllDevices: logoutAllDevices,
  };
}
