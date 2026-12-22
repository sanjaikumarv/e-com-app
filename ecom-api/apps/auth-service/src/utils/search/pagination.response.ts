import { Pagination } from './pagination.mapper';

export interface PaginatedInput<T> {
  data: T[];
  total: number;
  pagination: Pagination;
}

export const PaginationResponse = <T>(output: PaginatedInput<T>) => {
  const { data, total, pagination } = output;
  const { take, page } = pagination;
  return {
    results: data,
    pagination: {
      per_page: take,
      page: page,
      found: data?.length || 0,
      total,
    },
  };
};
