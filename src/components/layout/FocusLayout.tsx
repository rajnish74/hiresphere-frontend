import React, { Suspense } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { PageLoader } from "@/components/common/states";
import { HireSphereLogo } from "@/components/common/HireSphereLogo";

/**
 * Distraction-free shell for multi-step flows (applying to a job).
 * No navigation links: nothing here should pull the user out of the form.
 * Only the logo and an explicit Exit.
 */
export const FocusLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // "default" means the user landed here directly, so there is nothing to go back to.
  const exit = () =>
    location.key !== "default" ? navigate(-1) : navigate("/jobs");

  return (
    <div className="flex min-h-dvh flex-col bg-surface-50">
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="HireSphere home">
            <HireSphereLogo size="md" />
          </Link>

          <button
            type="button"
            onClick={exit}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <X className="h-3.5 w-3.5" /> Exit
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
};
