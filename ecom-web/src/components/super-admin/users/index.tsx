'use client';

import { Alert, Button } from '@/src/components/common';
import { RefreshIcon } from '@/src/components/common/icons';
import { CheckAccess } from '@/src/components/hoc';
import { getApiErrorMessage } from '@/src/utils';
import { useUsersState } from './hooks';
import UsersFilters from './users-filters';
import UsersList from './users-list';

function UsersPanelContent() {
  const {
    users,
    pagination,
    isLoading,
    isDebouncing,
    isError,
    error,
    limit,
    search,
    role,
    status,
    verifiedFilter,
    sortBy,
    sortOrder,
    hasActiveFilters,
    setPage,
    handleSearchChange,
    handleRoleChange,
    handleStatusChange,
    handleVerifiedChange,
    handleLimitChange,
    handleSortByChange,
    handleSortOrderChange,
    handleClearFilters,
    refetch,
  } = useUsersState();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Users
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Server-side paginated and filtered directory of all registered
            users.
          </p>
        </div>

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
      </div>

      <UsersFilters
        search={search}
        role={role}
        status={status}
        verifiedFilter={verifiedFilter}
        limit={limit}
        sortBy={sortBy}
        sortOrder={sortOrder}
        isDebouncing={isDebouncing}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={handleSearchChange}
        onRoleChange={handleRoleChange}
        onStatusChange={handleStatusChange}
        onVerifiedChange={handleVerifiedChange}
        onLimitChange={handleLimitChange}
        onSortByChange={handleSortByChange}
        onSortOrderChange={handleSortOrderChange}
        onClearFilters={handleClearFilters}
      />

      {isError && (
        <Alert variant="error">
          {getApiErrorMessage(error, 'Failed to load users list')}
        </Alert>
      )}

      <UsersList
        data={users}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={setPage}
      />
    </div>
  );
}

export default function UsersPanel() {
  return (
    <CheckAccess
      action="read"
      subject="users"
      fallback={
        <Alert variant="error">
          You do not have permission to view the users directory.
        </Alert>
      }
    >
      <UsersPanelContent />
    </CheckAccess>
  );
}
