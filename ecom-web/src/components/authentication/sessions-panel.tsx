'use client';

import { Alert, Button } from '@/src/components/common';
import { LogOutIcon, RefreshIcon } from '@/src/components/common/icons';
import { useSessionsState } from './hooks';
import SessionList from './session-list';

export default function SessionsPanel() {
  const {
    sessions,
    pagination,
    currentSessionId,
    isLoading,
    isLoggingOutOthers,
    revokingId,
    feedback,
    setPage,
    refetch,
    handleRevokeSession,
    handleLogoutOtherDevices,
    handleLogoutAllDevices,
  } = useSessionsState();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Active Sessions
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage logged-in devices and revoke individual or remote sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={isLoading}
            onClick={function handleRefresh() {
              void refetch();
            }}
          >
            <RefreshIcon width={14} height={14} />
            Refresh
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={isLoggingOutOthers}
            onClick={function handleOthers() {
              void handleLogoutOtherDevices();
            }}
          >
            <LogOutIcon width={14} height={14} />
            Log out other devices
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={function handleAll() {
              void handleLogoutAllDevices();
            }}
          >
            <LogOutIcon width={14} height={14} />
            Log out all
          </Button>
        </div>
      </div>

      {feedback && (
        <Alert variant={feedback.type === 'error' ? 'error' : 'success'}>
          {feedback.message}
        </Alert>
      )}

      <SessionList
        sessions={sessions}
        pagination={pagination}
        onPageChange={setPage}
        currentSessionId={currentSessionId}
        isLoading={isLoading}
        revokingId={revokingId}
        onRevoke={function revoke(sessionId) {
          void handleRevokeSession(sessionId);
        }}
      />
    </div>
  );
}
