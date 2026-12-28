import React from "react";
import { useLocation } from "react-router-dom";
import { Menu, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface AdminNavbarProps {
  onMenuToggle?: () => void;
}

function getAdminSectionTitle(pathname: string): string {
  if (pathname.startsWith("/admin/companies")) return "Company Verification";
  if (pathname.startsWith("/admin/reports")) return "Job Reports";
  if (pathname.startsWith("/admin/users")) return "User Management";
  if (pathname.startsWith("/admin/jobs")) return "Job Moderation";
  if (pathname.startsWith("/admin/applications")) return "Placements & Hires";
  if (pathname.startsWith("/admin/ai")) return "AI Operations";
  if (pathname.startsWith("/admin/audit-logs")) return "Audit Logs";
  if (pathname.startsWith("/admin/email-logs")) return "Email Logs";
  if (pathname.startsWith("/admin/outbox")) return "Outbox & DLQ";
  if (pathname.startsWith("/admin/billing")) return "Billing & Revenue";
  if (pathname.startsWith("/admin/analytics")) return "Product Analytics";
  if (pathname.startsWith("/admin/errors")) return "Error Monitor";
  if (pathname.startsWith("/admin/support")) return "Support Desk";
  if (pathname.startsWith("/admin/settings")) return "Account Settings";
  return "Overview";
}

export const AdminNavbar: React.FC<AdminNavbarProps> = ({ onMenuToggle }) => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const sectionTitle = getAdminSectionTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 shadow-2xs sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="cursor-pointer rounded-xl p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          title="Open Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-slate-400">Admin Console</span>
          <span className="text-slate-300">/</span>
          <span className="font-bold text-slate-800">{sectionTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700 sm:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          {user?.fullName || "Platform Admin"}
        </span>
      </div>
    </header>
  );
};
