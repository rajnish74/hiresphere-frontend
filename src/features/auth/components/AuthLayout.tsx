import React from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { HireSphereLogo } from "@/components/common/HireSphereLogo";
import { useAuth } from "@/context/AuthContext";
import { homeForRole } from "@/lib/roles";
import { safeRedirect } from "@/lib/redirect";
import { AuthSideBanner } from "@/features/auth/components/AuthSideBanner";
// import { AuthSideBanner } from "./AuthSideBanner";

/**
 * Shared shell for Login and Register (they used to duplicate it).
 *  - Signed-in users never see these pages: they are sent to ?redirect=
 *    (if it is a safe in-app path) or to their own portal. This is also
 *    what moves the user on right after a successful login/register.
 *  - min-h-dvh (not h-screen) so mobile browser bars do not clip the form.
 */
export const AuthLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated, user } = useAuth();
  const [params] = useSearchParams();

  if (isAuthenticated && user) {
    return (
      <Navigate
        to={safeRedirect(params.get("redirect")) ?? homeForRole(user.role)}
        replace
      />
    );
  }

  return (
    <div className="flex min-h-dvh w-full bg-white lg:h-dvh lg:overflow-hidden">
      <div className="flex w-full flex-col justify-between p-6 sm:p-12 lg:h-full lg:w-1/2 lg:overflow-y-auto">
        <Link to="/" className="w-fit" aria-label="HireSphere home">
          <HireSphereLogo size="md" />
        </Link>

        <main className="my-auto py-8">{children}</main>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} HireSphere</span>
          <Link to="/" className="hover:text-slate-600">
            Back to home
          </Link>
        </div>
      </div>

      <AuthSideBanner />
    </div>
  );
};
