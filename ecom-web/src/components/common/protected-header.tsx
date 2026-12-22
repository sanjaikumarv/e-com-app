'use client';

import Button from './button';
import { LogOutIcon, MenuIcon, UserIcon } from './icons';
import IconWrapper from './icon-wrapper';

export interface ProtectedHeaderProps {
  onClick: () => void;
  userName: string;
  roleLabel?: string | null;
  onLogout: () => void;
}

export default function ProtectedHeader({
  onClick,
  userName,
  roleLabel,
  onLogout,
}: ProtectedHeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 sm:px-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center gap-3">
        <IconWrapper
          onClick={onClick}
          position="left"
          ariaLabel="Toggle sidebar"
          className="inline-flex h-9 w-9 justify-center rounded-lg border border-zinc-200 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          <MenuIcon width={18} height={18} />
        </IconWrapper>

        {roleLabel && (
          <span className="hidden rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-600 sm:inline-flex dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {roleLabel.replace(/_/g, ' ')}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 text-sm text-zinc-600 sm:flex dark:text-zinc-300">
          <UserIcon width={16} height={16} />
          <span className="max-w-[180px] truncate font-medium">{userName}</span>
        </div>

        <Button variant="secondary" size="sm" onClick={onLogout}>
          <LogOutIcon width={14} height={14} />
          Sign out
        </Button>
      </div>
    </header>
  );
}
