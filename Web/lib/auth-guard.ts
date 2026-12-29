import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { UserRole } from "@/lib/navigation";

export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireRole(allowedRoles: UserRole[]) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login");
  }

  const role = String(
    (session.user as { role?: string }).role || "CUSTOMER"
  ).toUpperCase() as UserRole;

  if (!allowedRoles.includes(role)) {
    redirect("/access-denied");
  }

  return {
    session,
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      image: session.user.image ?? null,
      role,
    },
  };
}
