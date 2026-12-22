'use client';

import { memo } from 'react';
import { cn } from '@/src/utils';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from '../icons';

const BASE_BUTTON =
  'inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 select-none';
const ACTIVE_BUTTON =
  'bg-zinc-900 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-900';
const INACTIVE_BUTTON =
  'border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800';
const DISABLED_BUTTON =
  'cursor-not-allowed border border-zinc-100 text-zinc-300 dark:border-zinc-800 dark:text-zinc-600';

export interface PaginationMeta {
  per_page: number;
  page: number;
  found: number;
  total: number;
  total_pages: number;
}

export interface TablePaginationProps {
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
}

function getPageNumbers(
  page: number,
  totalPages: number,
): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  if (page > 3) {
    pages.push('ellipsis');
  }
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (page < totalPages - 2) {
    pages.push('ellipsis');
  }
  pages.push(totalPages);
  return pages;
}

function TablePagination({ pagination, onPageChange }: TablePaginationProps) {
  if (!pagination || !onPageChange) {
    return null;
  }

  const { page = 1, per_page = 10, total = 0, total_pages = 0 } = pagination;
  const from = total === 0 ? 0 : (page - 1) * per_page + 1;
  const to = Math.min(page * per_page, total);
  const canPrev = page > 1;
  const canNext = page < total_pages;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
      <span className="whitespace-nowrap text-xs text-zinc-500">
        {total === 0 ? 'No records' : `Showing ${from}–${to} of ${total}`}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="First page"
          onClick={function goFirst() {
            if (canPrev) {
              onPageChange(1);
            }
          }}
          disabled={!canPrev}
          className={cn(BASE_BUTTON, canPrev ? INACTIVE_BUTTON : DISABLED_BUTTON)}
        >
          <ChevronsLeftIcon width={14} height={14} />
        </button>

        <button
          type="button"
          aria-label="Previous page"
          onClick={function goPrev() {
            if (canPrev) {
              onPageChange(page - 1);
            }
          }}
          disabled={!canPrev}
          className={cn(BASE_BUTTON, canPrev ? INACTIVE_BUTTON : DISABLED_BUTTON)}
        >
          <ChevronLeftIcon width={14} height={14} />
        </button>

        {getPageNumbers(page, total_pages).map(function renderPage(p, idx) {
          if (p === 'ellipsis') {
            return (
              <span
                key={`ellipsis-${idx}`}
                className="inline-flex h-8 w-8 select-none items-center justify-center text-xs text-zinc-400"
              >
                …
              </span>
            );
          }

          return (
            <button
              key={p}
              type="button"
              aria-label={`Page ${p}`}
              onClick={function goToPage() {
                onPageChange(p);
              }}
              className={cn(
                BASE_BUTTON,
                p === page ? ACTIVE_BUTTON : INACTIVE_BUTTON,
              )}
            >
              {p}
            </button>
          );
        })}

        <button
          type="button"
          aria-label="Next page"
          onClick={function goNext() {
            if (canNext) {
              onPageChange(page + 1);
            }
          }}
          disabled={!canNext}
          className={cn(BASE_BUTTON, canNext ? INACTIVE_BUTTON : DISABLED_BUTTON)}
        >
          <ChevronRightIcon width={14} height={14} />
        </button>

        <button
          type="button"
          aria-label="Last page"
          onClick={function goLast() {
            if (canNext) {
              onPageChange(total_pages);
            }
          }}
          disabled={!canNext}
          className={cn(BASE_BUTTON, canNext ? INACTIVE_BUTTON : DISABLED_BUTTON)}
        >
          <ChevronsRightIcon width={14} height={14} />
        </button>
      </div>
    </div>
  );
}

export default memo(TablePagination);
