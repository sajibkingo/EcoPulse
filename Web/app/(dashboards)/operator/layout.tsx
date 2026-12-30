import {
  DashboardShell,
  type SidebarNavItem,
} from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/auth-guard";

const OPERATOR_NAV_ITEMS: SidebarNavItem[] = [
  { label: "Overview", href: "/operator/dashboard", icon: "LayoutDashboard" },
  {
    label: "Assigned Requests",
    href: "/operator/requests",
    icon: "Truck",
  },
  {
    label: "Waste Recycling",
    href: "/operator/recycling",
    icon: "Recycle",
  },
  {
    label: "Profile",
    href: "/operator/profile",
    icon: "User",
  },
];

export default async function OperatorDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user } = await requireRole(["OPERATOR"]);

  return (
    <DashboardShell user={user} navItems={OPERATOR_NAV_ITEMS}>
      {children}
    </DashboardShell>
  );
}
