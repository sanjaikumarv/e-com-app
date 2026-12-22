"use client";

import {
  LaptopIcon,
  ShieldIcon,
  UserIcon,
  UsersIcon,
} from "@/src/components/common/icons";
import { CheckAccess } from "@/src/components/hoc";
import DashboardActionCard from "../common/dashboard-action-card";
import DashboardHeader from "../common/dashboard-header";

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        label="Admin Dashboard"
        description="Oversee platform roles, permissions, profiles, and security sessions."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <CheckAccess action="read" subject="users">
          <DashboardActionCard
            href="/admin/users"
            title="Users Directory"
            description="Search, filter, and browse all registered users."
            icon={<UsersIcon width={20} height={20} />}
          />
        </CheckAccess>
        <CheckAccess action="read" subject="roles">
          <DashboardActionCard
            href="/admin/rbac"
            title="Roles & Permissions"
            description="View roles and manage role-permission assignments."
            icon={<ShieldIcon width={20} height={20} />}
          />
        </CheckAccess>
        <DashboardActionCard
          href="/admin/profile"
          title="My Profile"
          description="Update admin profile details and check effective permissions."
          icon={<UserIcon width={20} height={20} />}
        />
        <DashboardActionCard
          href="/admin/sessions"
          title="Active Sessions"
          description="Review and revoke active sessions across devices."
          icon={<LaptopIcon width={20} height={20} />}
        />
      </div>
    </div>
  );
}
