import { requireRole } from "@/lib/auth-guard";

export default async function OperatorDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireRole(["OPERATOR"]);
  return <div className="min-h-screen bg-background">{children}</div>;
}
