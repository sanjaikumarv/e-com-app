'use client';

import type { ChangeEvent } from 'react';
import { SearchIcon } from '../icons';
import Input from '../input';

export interface SearchFilterProps {
  globalFilter: string;
  setGlobalFilter: (value: string) => void;
  placeholder?: string;
}

export default function SearchFilter({
  globalFilter,
  setGlobalFilter,
  placeholder = 'Search...',
}: SearchFilterProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setGlobalFilter(event.target.value);
  }

  return (
    <div className="relative max-w-sm">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-3">
        <SearchIcon width={16} height={16} className="text-zinc-400" />
      </div>
      <Input
        value={globalFilter}
        onChange={handleChange}
        placeholder={placeholder}
        className="pl-9"
      />
    </div>
  );
}
