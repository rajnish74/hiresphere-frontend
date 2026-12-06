import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth, type UserRole } from "@/context/AuthContext";
import { homeForRole } from "@/lib/roles";

interface ProtectedRouteProps {
  /** Allowed roles. Omit to allow any signed-in user. */
  roles?: UserRole[];
  children?: React.ReactNode;
}

/**
 * Route guard used in App.tsx. Layouts no longer contain auth logic.
 *  - signed out  -> /login?redirect=<where they wanted to go>
 *  - wrong role  -> their own portal (no dead-end screens)
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  roles,
  children,
}) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    const target = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${target}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeForRole(user.role)} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
