import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { teamService } from "@/services/teamService";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Calendar,
  BarChart3,
  Building2,
  LifeBuoy,
  Settings,
  X,
  LogOut,
  ExternalLink,
  ShieldCheck,
  Plus,
  Webhook,
  Gift,
  ClipboardCheck,
  Globe,
  Send,
} from "lucide-react";
import { HireSphereLogo } from "../common/HireSphereLogo";
import { SmartAvatar } from "../common/SmartAvatar";
import { mediaService } from "@/services/mediaService";

interface RecruiterSidebarProps {
  onClose?: () => void;
  companyId?: number;
  companyName?: string;
  isVerified?: boolean;
}

const recruiterMenuItems = [
  {
    label: "Overview",
    icon: LayoutDashboard,
    path: "/recruiter/dashboard",
    interviewerAllowed: true,
  },
  {
    label: "Job Postings",
    icon: Briefcase,
    path: "/recruiter/jobs",
    interviewerAllowed: false,
  },
  {
    label: "All Candidates",
    icon: Users,
    path: "/recruiter/candidates",
    interviewerAllowed: true,
  },
  {
    label: "Interviews",
    icon: Calendar,
    path: "/recruiter/interviews",
    interviewerAllowed: true,
  },
  {
    label: "Analytics",
    icon: BarChart3,
    path: "/recruiter/analytics",
    interviewerAllowed: false,
  },

  {
    label: "Company Profile",
    icon: Building2,
    path: "/recruiter/company",
    interviewerAllowed: false,
  },
  {
    label: "Webhooks",
    icon: Webhook,
    path: "/recruiter/webhooks",
    interviewerAllowed: false,
  },
  {
    label: "Referrals",
    icon: Gift,
    path: "/recruiter/referrals",
    interviewerAllowed: false,
  },
  {
    label: "Onboarding",
    icon: ClipboardCheck,
    path: "/recruiter/onboarding",
    interviewerAllowed: false,
  },
  {
    label: "Career Page",
    icon: Globe,
    path: "/recruiter/career-page",
    interviewerAllowed: false,
  },
  { label: "Outreach", path: "/recruiter/outreach", icon: Send },
  {
    label: "Support",
    icon: LifeBuoy,
    path: "/recruiter/support",
  },
  {
    label: "Settings",
    icon: Settings,
    path: "/recruiter/settings",
    interviewerAllowed: true,
  },
];

export const RecruiterSidebar: React.FC<RecruiterSidebarProps> = ({
  onClose,
  companyId,
  companyName = "My Organization",
  isVerified = true,
}) => {
  const navigate = useNavigate();
  const { user, avatarUrl, logout } = useAuth();

  const { data: team } = useQuery({
    queryKey: ["recruiter", "team"],
    queryFn: teamService.getTeam,
    retry: false,
  });

  const isInterviewer = team?.myRole === "INTERVIEWER";
  const visibleMenuItems = isInterviewer
    ? recruiterMenuItems.filter((item) => item.interviewerAllowed)
    : recruiterMenuItems;

  const userName = user?.fullName || "Hiring Lead";
  const userEmail = user?.email || "recruiter@company.com";

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "RC";

  const companyInitials =
    companyName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "CO";

  const handleLogout = () => {
    onClose?.();
    logout();
    navigate("/login");
  };

  return (
    <aside
      data-company-id={companyId ?? ""}
      className="w-72 bg-white border-r border-slate-200/80 text-slate-800 flex flex-col justify-between h-full shrink-0 shadow-2xs"
    >
      <div className="flex flex-col flex-1 overflow-y-auto">
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <HireSphereLogo size="sm" />
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-primary-50 text-primary-700 border border-primary-200 shrink-0">
              {isInterviewer ? "Interviewer" : "Employer"}
            </span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 mx-3 my-3 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <SmartAvatar
              src={companyId ? mediaService.companyLogoUrlFor(companyId) : null}
              initials={companyInitials}
              alt={companyName}
              className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary-600 to-violet-600 text-white font-bold text-xs shadow-2xs"
            />
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-900 truncate">
                {companyName}
              </h4>
              <p className="text-[10px] text-slate-400 truncate">
                {isInterviewer ? "Interviewer Access" : "Hiring Workspace"}
              </p>
            </div>
          </div>

          {isVerified ? (
            <span
              title="Verified Employer on HireSphere"
              className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0"
            >
              <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified
            </span>
          ) : (
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 shrink-0">
              Pending
            </span>
          )}
        </div>

        {!isInterviewer && (
          <div className="px-3 mb-2">
            <button
              type="button"
              onClick={() => {
                onClose?.();
                navigate("/recruiter/jobs/new");
              }}
              className="w-full h-10 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-primary-600/15 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post New Opening</span>
            </button>
          </div>
        )}

        <nav className="p-3 space-y-1 flex-1">
          {visibleMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group relative ${
                    isActive
                      ? "bg-primary-50/80 text-primary-700 font-bold shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 bg-primary-600 rounded-r-full" />
                    )}
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isActive
                            ? "text-primary-600"
                            : "text-slate-400 group-hover:text-slate-600"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-100">
            <button
              onClick={() => {
                onClose?.();
                navigate("/jobs");
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-500 hover:text-primary-600 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer text-left"
            >
              <span>View public job board</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </nav>
      </div>

      <div className="p-3 border-t border-slate-100 bg-slate-50/50 shrink-0">
        <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary-600 text-white font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={userName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="min-w-0 pr-1">
              <p className="text-xs font-bold text-slate-900 truncate">
                {userName}
              </p>
              <p className="text-[10px] text-slate-400 truncate">{userEmail}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sign Out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div className="px-2 pt-2 flex items-center justify-between text-[9px] text-slate-400 font-mono">
          <span>HireSphere ATS</span>
          <span>Employer Suite v1.0</span>
        </div>
      </div>
    </aside>
  );
};
