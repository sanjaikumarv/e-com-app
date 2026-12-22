'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavigationItem } from '@/src/types';
import { cn } from '@/src/utils';
import { LogOutIcon, ShoppingBagIcon } from './icons';
import SidebarNavItem from './sidebar-nav-item';

export interface SidebarProps {
  open: boolean;
  navigationItems: NavigationItem[];
  homeHref: string;
  roleLabel?: string | null;
  onNavigate?: () => void;
  onLogout?: () => void;
}

export default function Sidebar({
  open,
  navigationItems,
  homeHref,
  roleLabel,
  onNavigate,
  onLogout,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Sidebar navigation"
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-zinc-200 bg-white transition-all duration-300 ease-in-out dark:border-zinc-800 dark:bg-zinc-900',
        open
          ? 'w-60 translate-x-0'
          : 'w-60 -translate-x-full md:w-16 md:translate-x-0',
      )}
    >
      <div className="flex h-16 items-center gap-3 border-b border-zinc-100 px-4 dark:border-zinc-800">
        <Link
          href={homeHref}
          onClick={onNavigate}
          className="flex items-center gap-2.5 overflow-hidden text-zinc-900 dark:text-zinc-100"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <ShoppingBagIcon width={16} height={16} />
          </span>
          <span
            className={cn(
              'truncate text-base font-semibold tracking-tight transition-opacity duration-200',
              open ? 'opacity-100' : 'md:hidden md:opacity-0',
            )}
          >
            ShopSphere
          </span>
        </Link>
      </div>

      {roleLabel && open && (
        <div className="px-4 pt-4 pb-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {roleLabel.replace(/_/g, ' ')}
          </p>
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
        {navigationItems.map(function renderNavItem(item) {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <SidebarNavItem
              key={item.href}
              item={item}
              isActive={isActive}
              open={open}
              onNavigate={onNavigate}
            />
          );
        })}
      </nav>

      {onLogout && (
        <div className="border-t border-zinc-100 p-2.5 dark:border-zinc-800">
          <button
            type="button"
            title={!open ? 'Sign out' : undefined}
            onClick={onLogout}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-red-50 hover:text-red-700 dark:text-zinc-400 dark:hover:bg-red-950/40 dark:hover:text-red-400',
              !open && 'md:justify-center md:px-0',
            )}
          >
            <LogOutIcon width={18} height={18} className="shrink-0" />
            <span
              className={cn(
                'truncate',
                open ? 'opacity-100' : 'md:hidden md:opacity-0',
              )}
            >
              Sign out
            </span>
          </button>
        </div>
      )}
    </aside>
  );
}
