'use client';

import { memo } from 'react';
import Link from 'next/link';
import type { NavIconKey, NavigationItem } from '@/src/types';
import { cn } from '@/src/utils';
import {
  LaptopIcon,
  LayoutDashboardIcon,
  ShieldIcon,
  UserIcon,
  UsersIcon,
} from './icons';

export interface SidebarNavItemProps {
  item: NavigationItem;
  isActive: boolean;
  open: boolean;
  onNavigate?: () => void;
}

function renderNavIcon(icon: NavIconKey) {
  switch (icon) {
    case 'dashboard':
      return <LayoutDashboardIcon width={18} height={18} className="shrink-0" />;
    case 'users':
    case 'staff':
      return <UsersIcon width={18} height={18} className="shrink-0" />;
    case 'sessions':
      return <LaptopIcon width={18} height={18} className="shrink-0" />;
    case 'profile':
      return <UserIcon width={18} height={18} className="shrink-0" />;
    case 'rbac':
      return <ShieldIcon width={18} height={18} className="shrink-0" />;
  }
}

function SidebarNavItem({
  item,
  isActive,
  open,
  onNavigate,
}: SidebarNavItemProps) {
  return (
    <Link
      href={item.href}
      title={!open ? item.label : undefined}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors',
        !open && 'md:justify-center md:px-0',
        isActive
          ? 'bg-zinc-900 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-900'
          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100',
      )}
    >
      {renderNavIcon(item.icon)}
      <span
        className={cn(
          'truncate transition-opacity duration-200',
          open ? 'opacity-100' : 'md:hidden md:opacity-0',
        )}
      >
        {item.label}
      </span>
    </Link>
  );
}

export default memo(SidebarNavItem);
