import {
  DashboardShell,
  type SidebarNavItem,
} from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/auth-guard";

const CUSTOMER_NAV_ITEMS: SidebarNavItem[] = [
  { label: "Overview", href: "/dashboard", icon: "LayoutDashboard" },
  {
    label: "Request Pickup",
    href: "/dashboard/request-pickup",
    icon: "PlusCircle",
  },
  { label: "My Requests", href: "/dashboard/requests", icon: "ClipboardList" },
  { label: "Payment History", href: "/dashboard/payments", icon: "CreditCard" },
  { label: "Profile", href: "/dashboard/profile", icon: "User" },
];

export default async function CustomerDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user } = await requireRole(["CUSTOMER"]);

  return (
    <DashboardShell user={user} navItems={CUSTOMER_NAV_ITEMS}>
      {children}
    </DashboardShell>
  );
}
