'use client';

import { LaptopIcon, UserIcon } from '@/src/components/common/icons';
import DashboardActionCard from './DashboardActionCard';
import DashboardHeader from './DashboardHeader';

export default function SellerStaffDashboard() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        label="Seller Staff Dashboard"
        description="Handle day-to-day store inventory, products, and order fulfillment."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DashboardActionCard
          href="/seller-staff/profile"
          title="My Profile"
          description="View your assigned store permissions and update your profile."
          icon={<UserIcon width={20} height={20} />}
        />
        <DashboardActionCard
          href="/seller-staff/sessions"
          title="Active Sessions"
          description="View and manage devices signed in to your staff account."
          icon={<LaptopIcon width={20} height={20} />}
        />
      </div>
    </div>
  );
}
