import { requireRole } from "@/lib/auth-guard";

export default async function CustomerDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireRole(["CUSTOMER"]);
  return <div className="min-h-screen bg-background">{children}</div>;
}
