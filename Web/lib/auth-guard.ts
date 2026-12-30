import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getMongoDb } from "@/lib/mongodb";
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

  const db = await getMongoDb();
  const dbUser = await db
    .collection("user")
    .findOne({ email: String(session.user.email).toLowerCase() });

  if (!dbUser || dbUser.isActive === false) {
    redirect("/login");
  }

  const role = String(dbUser.role || "CUSTOMER").toUpperCase() as UserRole;

  if (!allowedRoles.includes(role)) {
    redirect("/access-denied");
  }

  return {
    session,
    user: {
      id: dbUser._id.toString(),
      name: String(dbUser.name || session.user.name),
      email: String(dbUser.email),
      image: (dbUser.image as string | null) ?? null,
      role,
    },
  };
}
