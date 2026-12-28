import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import { mediaService } from "@/services/mediaService";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import {
  Menu,
  PlusCircle,
  Building2,
  ChevronDown,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";

interface RecruiterNavbarProps {
  onMenuToggle?: () => void;
  companyName?: string;
  isVerified?: boolean;
}

function getSectionTitle(pathname: string): string {
  if (pathname.includes("/pipeline")) return "Candidate Pipeline";
  if (pathname.endsWith("/jobs/new")) return "Post New Opening";
  if (pathname.includes("/jobs/") && pathname.endsWith("/edit"))
    return "Edit Opening";
  if (pathname.startsWith("/recruiter/jobs")) return "Job Postings";
  if (pathname.startsWith("/recruiter/candidates")) return "All Candidates";
  if (pathname.startsWith("/recruiter/interviews")) return "Interviews";
  if (pathname.startsWith("/recruiter/analytics")) return "Analytics";
  if (pathname.startsWith("/recruiter/company")) return "Company Profile";
  if (pathname.startsWith("/recruiter/outreach")) return "Outreach Sequences";
  if (pathname.startsWith("/recruiter/support")) return "Help & Support";
  if (pathname.startsWith("/recruiter/settings")) return "Account Settings";
  return "Overview";
}

export const RecruiterNavbar: React.FC<RecruiterNavbarProps> = ({
  onMenuToggle,
  companyName = "My Organization",
  isVerified = true,
}) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, avatarUrl, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const userName = user?.fullName || "Hiring Manager";
  const userEmail = user?.email || "recruiter@company.com";
  const sectionTitle = getSectionTitle(pathname);

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "RC";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="h-16 bg-white border-b border-slate-100 px-4 sm:px-6 lg:px-8 flex items-center justify-between shrink-0 sticky top-0 z-30 shadow-2xs">
      {/* Left: Mobile Toggle + Mobile Company Badge / Desktop Section Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile-only Company Quick Pill */}
        <div className="hidden sm:flex lg:hidden items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="w-6 h-6 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-xs">
            <Building2 className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[150px]">
                {companyName}
              </span>
              {isVerified && (
                <span title="Verified Organization">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 inline" />
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 block -mt-0.5">
              Recruiter Operations
            </span>
          </div>
        </div>

        {/* Desktop Contextual Section Breadcrumb */}
        <div className="hidden lg:flex items-center gap-2 text-xs">
          <span className="font-medium text-slate-400">Employer Portal</span>
          <span className="text-slate-300">/</span>
          <span className="font-bold text-slate-800">{sectionTitle}</span>
        </div>
      </div>

      {/* Right: Actions + Notifications + Profile Menu */}
      <div className="flex items-center gap-3">
        {/* Mobile-only Post Opening button */}
        <Button
          size="sm"
          onClick={() => navigate("/recruiter/jobs/new")}
          className="lg:hidden h-9 px-3 text-xs font-bold rounded-xl cursor-pointer shadow-md shadow-primary-600/10 flex items-center gap-1.5"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Post Job</span>
        </Button>

        {/* Live In-App Notifications */}
        <NotificationBell />

        {/* User Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2.5 p-1 rounded-full hover:bg-slate-50 transition-colors cursor-pointer group"
          >
            <SmartAvatar
              src={
                avatarUrl ||
                (user?.id ? mediaService.avatarUrlFor(user.id) : null)
              }
              initials={initials}
              alt={user?.fullName || "Recruiter"}
              className="w-8 h-8 rounded-full bg-primary-600 text-white font-bold text-xs"
            />

            <div className="text-left hidden sm:block leading-tight">
              <h4 className="text-xs font-bold text-slate-900 group-hover:text-primary-600 transition-colors truncate max-w-[120px]">
                {userName}
              </h4>
              <p className="text-[10px] text-primary-600 font-semibold">
                Employer Role
              </p>
            </div>

            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                isDropdownOpen ? "rotate-180 text-primary-600" : ""
              }`}
            />
          </button>

          {/* Menu Card */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-4 py-3 border-b border-slate-50">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {userName}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {userEmail}
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary-50 border border-primary-100/60 text-primary-700 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-600" />
                  <span>Authorized Recruiter</span>
                </div>
              </div>

              <div className="p-1 space-y-0.5">
                <button
                  onClick={() => {
                    navigate("/recruiter/settings");
                    setIsDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Account & Organization Settings</span>
                </button>
              </div>

              <div className="p-1 border-t border-slate-50 mt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
