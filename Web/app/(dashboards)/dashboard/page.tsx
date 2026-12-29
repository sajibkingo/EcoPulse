import { requireRole } from "@/lib/auth-guard";

export default async function CustomerDashboardPage() {
  const { user } = await requireRole(["CUSTOMER"]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <span className="inline-flex rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700">
        {user.role}
      </span>
      <h1 className="mt-3 text-2xl font-bold tracking-tight">
        Customer Dashboard
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Welcome back, {user.name} ({user.email}).
      </p>
    </div>
  );
}
