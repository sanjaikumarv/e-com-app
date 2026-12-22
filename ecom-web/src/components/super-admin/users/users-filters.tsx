'use client';

import type { ChangeEvent } from 'react';
import { Button, Input } from '@/src/components/common';
import { SearchIcon, XIcon } from '@/src/components/common/icons';
import { ROLE_CODES } from '@/src/constants';
import type { UserSortField, UserStatus } from '@/src/types';

export interface UsersFiltersProps {
  search: string;
  role: string;
  status: UserStatus | '';
  verifiedFilter: '' | 'true' | 'false';
  limit: number;
  sortBy: UserSortField;
  sortOrder: 'asc' | 'desc';
  isDebouncing: boolean;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onStatusChange: (value: UserStatus | '') => void;
  onVerifiedChange: (value: '' | 'true' | 'false') => void;
  onLimitChange: (value: number) => void;
  onSortByChange: (value: UserSortField) => void;
  onSortOrderChange: (value: 'asc' | 'desc') => void;
  onClearFilters: () => void;
}

const SELECT_CLASS =
  'h-10 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

export default function UsersFilters({
  search,
  role,
  status,
  verifiedFilter,
  limit,
  sortBy,
  sortOrder,
  isDebouncing,
  hasActiveFilters,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onVerifiedChange,
  onLimitChange,
  onSortByChange,
  onSortOrderChange,
  onClearFilters,
}: UsersFiltersProps) {
  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    onSearchChange(event.target.value);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="relative min-w-[220px] flex-1">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-3">
          <SearchIcon width={16} height={16} className="text-zinc-400" />
        </div>
        <Input
          value={search}
          onChange={handleSearch}
          placeholder="Search name, email, or phone..."
          className="pl-9"
        />
        {isDebouncing && (
          <span className="absolute inset-y-0 right-3 flex items-center text-[11px] text-zinc-400">
            Searching...
          </span>
        )}
      </div>

      <select
        aria-label="Filter by role"
        value={role}
        onChange={function handleRole(event) {
          onRoleChange(event.target.value);
        }}
        className={SELECT_CLASS}
      >
        <option value="">All Roles</option>
        {Object.values(ROLE_CODES).map(function renderRole(code) {
          return (
            <option key={code} value={code}>
              {code.replace(/_/g, ' ')}
            </option>
          );
        })}
      </select>

      <select
        aria-label="Filter by status"
        value={status}
        onChange={function handleStatus(event) {
          onStatusChange(event.target.value as UserStatus | '');
        }}
        className={SELECT_CLASS}
      >
        <option value="">All Status</option>
        <option value="ACTIVE">Active</option>
        <option value="BLOCKED">Blocked</option>
        <option value="SUSPENDED">Suspended</option>
        <option value="DELETED">Deleted</option>
      </select>

      <select
        aria-label="Filter by email verification"
        value={verifiedFilter}
        onChange={function handleVerified(event) {
          onVerifiedChange(event.target.value as '' | 'true' | 'false');
        }}
        className={SELECT_CLASS}
      >
        <option value="">All Emails</option>
        <option value="true">Verified</option>
        <option value="false">Unverified</option>
      </select>

      <select
        aria-label="Sort by field"
        value={sortBy}
        onChange={function handleSortBy(event) {
          onSortByChange(event.target.value as UserSortField);
        }}
        className={SELECT_CLASS}
      >
        <option value="createdAt">Created Date</option>
        <option value="email">Email</option>
        <option value="status">Status</option>
      </select>

      <select
        aria-label="Sort order"
        value={sortOrder}
        onChange={function handleSortOrder(event) {
          onSortOrderChange(event.target.value as 'asc' | 'desc');
        }}
        className={SELECT_CLASS}
      >
        <option value="desc">Newest / Desc</option>
        <option value="asc">Oldest / Asc</option>
      </select>

      <select
        aria-label="Rows per page"
        value={limit}
        onChange={function handleLimit(event) {
          onLimitChange(Number(event.target.value));
        }}
        className={SELECT_CLASS}
      >
        <option value={10}>10 / page</option>
        <option value={20}>20 / page</option>
        <option value={50}>50 / page</option>
        <option value={100}>100 / page</option>
      </select>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onClearFilters}>
          <XIcon width={14} height={14} />
          Clear
        </Button>
      )}
    </div>
  );
}
