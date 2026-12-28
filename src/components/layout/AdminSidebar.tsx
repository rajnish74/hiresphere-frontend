import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  Activity,
  AlertOctagon,
  BarChart3,
  Briefcase,
  Building2,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Flag,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  ScrollText,
  LifeBuoy,
  Settings,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { HireSphereLogo } from "@/components/common/HireSphereLogo";

interface AdminSidebarProps {
  onClose?: () => void;
}

const MENU_GROUPS = [
  {
    label: "Operations",
    items: [
      { label: "Overview", icon: LayoutDashboard, path: "/admin/dashboard" },
      { label: "Companies", icon: Building2, path: "/admin/companies" },
      { label: "Job Reports", icon: Flag, path: "/admin/reports" },
      { label: "Placements", icon: FileCheck2, path: "/admin/applications" },
      { label: "Billing & Revenue", icon: CreditCard, path: "/admin/billing" },
    ],
  },
  {
    label: "Moderation & Users",
    items: [
      { label: "Users", icon: Users, path: "/admin/users" },
      { label: "Job Moderation", icon: Briefcase, path: "/admin/jobs" },
    ],
  },
  {
    label: "System & Observability",
    items: [
      { label: "AI Operations", icon: Sparkles, path: "/admin/ai" },
      { label: "Audit Logs", icon: ScrollText, path: "/admin/audit-logs" },
      { label: "Email Logs", icon: Mail, path: "/admin/email-logs" },
      { label: "Outbox & DLQ", icon: Layers, path: "/admin/outbox" },
      { label: "Product Analytics", icon: BarChart3, path: "/admin/analytics" },
      { label: "Error Monitor", icon: AlertOctagon, path: "/admin/errors" },
      { label: "Support Desk", icon: LifeBuoy, path: "/admin/support" },
      { label: "Settings", icon: Settings, path: "/admin/settings" },
    ],
  },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const userName = user?.fullName || "Platform Admin";
  const userEmail = user?.email || "admin@hiresphere.com";
  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "AD";

  const handleLogout = () => {
    onClose?.();
    logout();
    navigate("/login");
  };

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white text-slate-800 shadow-2xs">
      <div className="flex flex-1 flex-col overflow-y-auto">
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <HireSphereLogo size="sm" />
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-900 bg-slate-900 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
              <ShieldAlert className="h-3 w-3 text-amber-400" />
              Admin
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-600 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Governance Workspace Pill */}
        <div className="mx-3 my-3 flex items-center justify-between rounded-2xl border border-slate-200/70 bg-slate-50 p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white shadow-2xs">
              <Activity className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Trust & Ops</p>
              <p className="text-[10px] text-slate-400">Platform Governance</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </span>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 space-y-5 px-3 py-2">
          {MENU_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-primary-50/80 font-bold text-primary-700 shadow-2xs"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-primary-600" />
                        )}
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive
                              ? "text-primary-600"
                              : "text-slate-400 group-hover:text-slate-600"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}

          <div className="border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => {
                onClose?.();
                navigate("/jobs");
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-50 hover:text-primary-600"
            >
              <span>View public job board</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </nav>
      </div>

      {/* Footer Admin Info */}
      <div className="shrink-0 border-t border-slate-100 bg-slate-50/50 p-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-2 shadow-2xs">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0 pr-1">
              <p className="truncate text-xs font-bold text-slate-900">
                {userName}
              </p>
              <p className="truncate text-[10px] text-slate-400">{userEmail}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
