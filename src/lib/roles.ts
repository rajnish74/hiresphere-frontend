import type { UserRole } from "@/context/AuthContext";

/** Where each role lands after login / when blocked from a portal. */
export function homeForRole(role: UserRole | undefined): string {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "RECRUITER":
      return "/recruiter/dashboard";
    case "CANDIDATE":
    default:
      return "/dashboard";
  }
}
