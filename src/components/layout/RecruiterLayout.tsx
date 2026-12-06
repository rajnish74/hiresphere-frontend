import React, { Suspense, useState } from "react";
import { Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { recruiterService } from "@/services/recruiterService";
import { PageLoader } from "@/components/common/states";
import { RecruiterSidebar } from "./RecruiterSidebar";
import { RecruiterNavbar } from "./RecruiterNavbar";

/** Auth + role checks live in <ProtectedRoute> (see App.tsx), not here. */
export const RecruiterLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};
