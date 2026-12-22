"use client";

import { useCallback, useMemo, useState } from "react";
import { useDebounce } from "@/src/hooks";
import type { ListUsersQuery, UserSortField, UserStatus } from "@/src/types";
import { useUsersList } from "../api";

export function useUsersState() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState<UserStatus | "">("");
  const [verifiedFilter, setVerifiedFilter] = useState<"" | "true" | "false">(
    "",
  );
  const [sortBy, setSortBy] = useState<UserSortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const debouncedSearch = useDebounce(search.trim(), 2000);

  const query = useMemo<ListUsersQuery>(
    () => ({
      page,
      limit,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(role ? { role } : {}),
      ...(status ? { status } : {}),
      ...(verifiedFilter !== ""
        ? { isEmailVerified: verifiedFilter === "true" }
        : {}),
      sortBy,
      sortOrder,
    }),
    [
      page,
      limit,
      debouncedSearch,
      role,
      status,
      verifiedFilter,
      sortBy,
      sortOrder,
    ],
  );

  const usersQuery = useUsersList(query);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleRoleChange = useCallback((value: string) => {
    setRole(value);
    setPage(1);
  }, []);

  const handleStatusChange = useCallback((value: UserStatus | "") => {
    setStatus(value);
    setPage(1);
  }, []);

  const handleVerifiedChange = useCallback((value: "" | "true" | "false") => {
    setVerifiedFilter(value);
    setPage(1);
  }, []);

  const handleLimitChange = useCallback((value: number) => {
    setLimit(value);
    setPage(1);
  }, []);

  const handleSortByChange = useCallback((value: UserSortField) => {
    setSortBy(value);
    setPage(1);
  }, []);

  const handleSortOrderChange = useCallback((value: "asc" | "desc") => {
    setSortOrder(value);
    setPage(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearch("");
    setRole("");
    setStatus("");
    setVerifiedFilter("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  }, []);

  const hasActiveFilters = Boolean(
    search || role || status || verifiedFilter !== "",
  );

  return {
    users: usersQuery.data?.data?.items ?? [],
    pagination: usersQuery.data?.data?.pagination,
    isLoading: usersQuery.isLoading || usersQuery.isFetching,
    isDebouncing: search.trim() !== debouncedSearch,
    isError: usersQuery.isError,
    error: usersQuery.error,
    page,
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
    refetch: usersQuery.refetch,
  };
}
