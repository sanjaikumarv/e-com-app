'use client';

import { LaptopIcon, PlusIcon, UserIcon } from '@/src/components/common/icons';
import { CheckAccess } from '@/src/components/hoc';
import DashboardActionCard from './DashboardActionCard';
import DashboardHeader from './DashboardHeader';

export default function SellerDashboard() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        label="Seller Dashboard"
        description="Manage your store staff, profile, and active device sessions."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <CheckAccess action="create" subject="seller_staff">
          <DashboardActionCard
            href="/seller/staff"
            title="Manage Staff"
            description="Create SELLER_STAFF accounts for inventory and order operations."
            icon={<PlusIcon width={20} height={20} />}
          />
        </CheckAccess>
        <DashboardActionCard
          href="/seller/profile"
          title="My Profile"
          description="Update your seller profile and inspect effective permissions."
          icon={<UserIcon width={20} height={20} />}
        />
        <DashboardActionCard
          href="/seller/sessions"
          title="Active Sessions"
          description="Control which devices are signed in to your seller account."
          icon={<LaptopIcon width={20} height={20} />}
        />
      </div>
    </div>
  );
}
