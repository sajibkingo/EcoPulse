export type UserRole = "CUSTOMER" | "OPERATOR" | "ADMIN";

export interface NavUser {
  id?: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export const PUBLIC_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
] as const;

export function getDashboardPathByRole(role?: string | null): string {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "/admin/dashboard";
    case "OPERATOR":
      return "/operator/dashboard";
    case "CUSTOMER":
    default:
      return "/dashboard";
  }
}

export function getProfilePathByRole(role?: string | null): string {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "/admin/dashboard";
    case "OPERATOR":
      return "/operator/dashboard";
    case "CUSTOMER":
    default:
      return "/dashboard/profile";
  }
}
