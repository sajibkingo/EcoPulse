import {
  DashboardShell,
  type SidebarNavItem,
} from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/auth-guard";

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { label: "Overview", href: "/admin/dashboard", icon: "LayoutDashboard" },
  { label: "Waste Categories", href: "/admin/categories", icon: "Layers" },
  { label: "Operators", href: "/admin/operators", icon: "Users" },
  { label: "Service Areas", href: "/admin/areas", icon: "MapPin" },
  {
    label: "Collection Requests",
    href: "/admin/requests",
    icon: "ClipboardList",
  },
];

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user } = await requireRole(["ADMIN"]);

  return (
    <DashboardShell user={user} navItems={ADMIN_NAV_ITEMS}>
      {children}
    </DashboardShell>
  );
}
