import { requireRole } from "@/lib/auth-guard";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireRole(["ADMIN"]);
  return <div className="min-h-screen bg-background">{children}</div>;
}
