'use client';

import { useState, type ReactNode } from 'react';
import { ProtectedHeader, Sidebar } from '@/src/components/common';
import {
  LOGIN_REDIRECT_ROUTES,
  NAVIGATION_OPTIONS,
} from '@/src/constants/routes';
import { useAuth } from '@/src/contexts';
import { cn, formatUserDisplayName, resolvePrimaryRole } from '@/src/utils';

export interface ProtectedShellProps {
  children: ReactNode;
}

export default function ProtectedShell({ children }: ProtectedShellProps) {
  const [sidebar, setSidebar] = useState(true);
  const { user, logout } = useAuth();

  const role = resolvePrimaryRole(user?.roles);
  const navigationItems = role ? NAVIGATION_OPTIONS[role] : [];
  const homeHref = role ? LOGIN_REDIRECT_ROUTES[role] : '/';
  const displayName = formatUserDisplayName(
    user?.firstName,
    user?.lastName,
    user?.email,
  );

  function handleToggleSidebar() {
    setSidebar((prev) => !prev);
  }

  function handleCloseMobile() {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebar(false);
    }
  }

  function handleLogout() {
    void logout();
  }

  return (
    <>
      <Sidebar
        open={sidebar}
        navigationItems={navigationItems}
        homeHref={homeHref}
        roleLabel={role}
        onNavigate={handleCloseMobile}
        onLogout={handleLogout}
      />

      {sidebar && (
        <div
          className="fixed inset-0 z-30 bg-zinc-900/25 backdrop-blur-xs md:hidden"
          onClick={function closeOverlay() {
            setSidebar(false);
          }}
          aria-hidden="true"
        />
      )}

      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-300 ease-in-out',
          sidebar ? 'ml-0 md:ml-60' : 'ml-0 md:ml-16',
        )}
      >
        <div className="sticky top-0 z-20 bg-white dark:bg-zinc-900">
          <ProtectedHeader
            onClick={handleToggleSidebar}
            userName={displayName}
            roleLabel={role}
            onLogout={handleLogout}
          />
        </div>

        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <div className="min-h-[calc(100vh-4rem)] p-4 sm:p-6">{children}</div>
        </main>
      </div>
    </>
  );
}
