"use client";

import {
  LaptopIcon,
  ShieldIcon,
  UserIcon,
  UsersIcon,
} from "@/src/components/common/icons";
import { CheckAccess } from "@/src/components/hoc";
import { DashboardActionCard, DashboardHeader } from "@/src/components/common";

export default function SuperAdminDashboard() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        label="Super Admin Dashboard"
        description="Full platform control across RBAC definitions, users, and sessions."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <CheckAccess action="read" subject="users">
          <DashboardActionCard
            href="/super-admin/users"
            title="Users Directory"
            description="Search, filter, and browse all registered users."
            icon={<UsersIcon width={20} height={20} />}
          />
        </CheckAccess>
        <CheckAccess action="read" subject="roles">
          <DashboardActionCard
            href="/super-admin/rbac"
            title="RBAC Control"
            description="Create roles and configure permissions across the entire platform."
            icon={<ShieldIcon width={20} height={20} />}
          />
        </CheckAccess>
        <DashboardActionCard
          href="/super-admin/profile"
          title="My Profile"
          description="Update profile information and verify super-admin access."
          icon={<UserIcon width={20} height={20} />}
        />
        <DashboardActionCard
          href="/super-admin/sessions"
          title="Active Sessions"
          description="Audit and revoke active device sessions."
          icon={<LaptopIcon width={20} height={20} />}
        />
      </div>
    </div>
  );
}
