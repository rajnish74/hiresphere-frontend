import React, { Suspense, useState } from "react";
import { Outlet } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AlertTriangle, RotateCw } from "lucide-react";
import { toast } from "sonner";
import { recruiterService } from "@/services/recruiterService";
import { authService } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/lib/errors";
import { PageLoader } from "@/components/common/states";
import { RecruiterSidebar } from "./RecruiterSidebar";
import { RecruiterNavbar } from "./RecruiterNavbar";

/** Auth + role checks live in <ProtectedRoute> (see App.tsx), not here. */
export const RecruiterLayout: React.FC = () => {
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const resend = useMutation({
    mutationFn: authService.resendVerification,
    onSuccess: () =>
      toast.success("Verification link sent", {
        description: `Check your inbox (${user?.email}) to verify your account.`,
      }),
    onError: (err) =>
      toast.error("Could not resend", {
        description: getErrorMessage(
          err,
          "Too many requests. Please try again in a few minutes.",
        ),
      }),
  });

  const { data: company } = useQuery({
    queryKey: ["recruiter", "company"],
    queryFn: recruiterService.getCompany,
    retry: false, // a recruiter without a company yet gets a 404: that is expected
    select: (res) => {
      const d = res?.data ?? res;
      const raw = d?.status || d?.verificationStatus;
      return {
        id: d?.id as number | undefined,
        name: (d?.name as string | undefined) || "My Organization",
        isVerified: raw === "APPROVED" || raw === "VERIFIED",
      };
    },
  });

  const companyInfo = company ?? {
    id: undefined,
    name: "My Organization",
    isVerified: false,
  };

  return (
    <div className="flex h-screen w-full bg-surface-50 overflow-hidden">
      {/* 1. Desktop Fixed Recruiter Sidebar */}
      <div className="hidden lg:block h-full shrink-0">
        <RecruiterSidebar
          companyName={companyInfo.name}
          companyId={companyInfo.id}
          isVerified={companyInfo.isVerified}
        />
      </div>

      {/* 2. Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
          />
          <div className="relative z-50 h-full animate-in slide-in-from-left duration-200">
            <RecruiterSidebar
              companyName={companyInfo.name}
              companyId={companyInfo.id}
              isVerified={companyInfo.isVerified}
              onClose={() => setIsMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* 3. Main Content Viewport */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        <RecruiterNavbar
          companyName={companyInfo.name}
          isVerified={companyInfo.isVerified}
          onMenuToggle={() => setIsMobileMenuOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-5">
          {user && !user.emailVerified && (
            <div
              role="alert"
              className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3 text-amber-800">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="font-bold">
                    Verify your email ({user.email}) to publish jobs live.
                  </p>
                  <p className="mt-0.5 text-[11px] text-amber-700">
                    You can set up your company profile and save job drafts in
                    the meantime.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => resend.mutate()}
                disabled={resend.isPending}
                className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-1.5 font-bold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50"
              >
                <RotateCw
                  className={`h-3.5 w-3.5 ${resend.isPending ? "animate-spin" : ""}`}
                />
                Resend link
              </button>
            </div>
          )}

          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};
