"use client";

import { LaptopIcon, UserIcon } from "@/src/components/common/icons";
import DashboardActionCard from "./DashboardActionCard";
import DashboardHeader from "./DashboardHeader";

const dashboardActions = [
  {
    href: "/customer/profile",
    title: "My Profile",
    description: "Update your personal details and view your permissions.",
    icon: <UserIcon width={20} height={20} />,
  },
  {
    href: "/customer/sessions",
    title: "Active Sessions",
    description: "Review signed-in devices and revoke any unwanted session.",
    icon: <LaptopIcon width={20} height={20} />,
  },
];

export default function CustomerDashboard() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        label="Customer Dashboard"
        description="Manage your profile, saved addresses, and active device sessions."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {dashboardActions.map((action, index) => (
          <DashboardActionCard
            key={index}
            href={action.href}
            title={action.title}
            description={action.description}
            icon={action.icon}
          />
        ))}
      </div>
    </div>
  );
}
