import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Award,
  Bookmark,
  Briefcase,
  Building2,
  ChevronDown,
  ClipboardCheck,
  Gift,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  LifeBuoy,
  Settings,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HireSphereLogo } from "@/components/common/HireSphereLogo";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { useAuth } from "@/context/AuthContext";
import { initials as toInitials } from "@/lib/format";

type NavLink = { to: string; label: string };
type MenuItem = { to: string; label: string; icon: LucideIcon };

/** Signed-out visitors (and employers browsing the public site). */
const PUBLIC_LINKS: NavLink[] = [
  { to: "/jobs", label: "Find Jobs" },
  { to: "/companies", label: "Browse Companies" },
  { to: "/why-hiresphere", label: "Why HireSphere" },
  { to: "/about", label: "About Us" },
];

/** Top bar stays clean with 5 primary items. */
const CANDIDATE_LINKS: NavLink[] = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/jobs", label: "Find Jobs" },
  { to: "/applications", label: "Applications" },
  { to: "/resume-builder", label: "Resume Studio" },
  { to: "/mock-interview", label: "Mock Interview" },
  { to: "/career-coach", label: "Career Coach" },
];

/** Secondary links live cleanly inside the top-right account dropdown. */
const CANDIDATE_MENU: MenuItem[] = [
  { to: "/profile", label: "Profile & Photo", icon: User },
  { to: "/saved-jobs", label: "Saved Jobs", icon: Bookmark },
  { to: "/companies", label: "Browse Companies", icon: Building2 },
  { to: "/salary-insights", label: "Salary Insights", icon: IndianRupee },
  { to: "/assessments", label: "Skill Tests", icon: Award },
  { to: "/referrals", label: "Referrals", icon: Gift },
  { label: "Onboarding", to: "/onboarding", icon: ClipboardCheck },

  { to: "/support", label: "Help & Support", icon: LifeBuoy },
  { to: "/settings", label: "Settings", icon: Settings },
];

// Recruiter settings live under /recruiter/settings (/settings is candidate-only).
const RECRUITER_MENU: MenuItem[] = [
  {
    to: "/recruiter/dashboard",
    label: "Employer dashboard",
    icon: LayoutDashboard,
  },
  { to: "/recruiter/jobs", label: "Manage jobs", icon: Briefcase },
  { to: "/recruiter/company", label: "Company profile", icon: Building2 },
  { to: "/recruiter/support", label: "Help & Support", icon: LifeBuoy },
  { to: "/recruiter/settings", label: "Settings", icon: Settings },
];

export const AppNavbar: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, isAuthenticated, avatarUrl, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const userName = user?.fullName || "User";
  const userInitials = toInitials(userName);
  const isRecruiter = user?.role === "RECRUITER" || user?.role === "ADMIN";
  const isCandidate = isAuthenticated && !isRecruiter;
  const navLinks = isCandidate ? CANDIDATE_LINKS : PUBLIC_LINKS;
  const accountMenu = isRecruiter ? RECRUITER_MENU : CANDIDATE_MENU;
  const roleLabel = isRecruiter ? "Employer" : "Candidate";

  // Close menus whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  // Outside click + Escape for the account menu.
  useEffect(() => {
    if (!userMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      )
        setUserMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setUserMenuOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [userMenuOpen]);

  const isActive = (to: string) =>
    pathname === to || pathname.startsWith(`${to}/`);

  // A plain function (not a component) so it is not re-created on every render.
  const renderAvatar = (size = "h-8 w-8") => (
    <div
      className={`${size} flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-tr from-primary-600 to-violet-600 text-xs font-bold text-white`}
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <span>{userInitials}</span>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 h-20 border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <HireSphereLogo size="md" />

        <nav
          aria-label="Main"
          className="hidden items-center gap-6 text-xs font-semibold text-slate-600 lg:flex xl:gap-8"
        >
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              aria-current={isActive(l.to) ? "page" : undefined}
              className={`relative py-2 transition-colors ${
                isActive(l.to)
                  ? "font-bold text-primary-600 after:absolute after:inset-x-0 after:-bottom-[1.4rem] after:h-0.5 after:rounded-full after:bg-primary-600"
                  : "hover:text-primary-600"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {!isAuthenticated && (
            <Link
              to="/register?role=recruiter"
              className="font-bold text-primary-600 hover:text-primary-700"
            >
              For Employers
            </Link>
          )}
        </nav>

        {/* Desktop right side */}
        <div className="hidden items-center gap-2 lg:flex">
          {isAuthenticated ? (
            <>
              <NotificationBell mobileTopClass="top-[5.25rem]" />

              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  aria-label="Account menu"
                  className="group flex cursor-pointer items-center gap-2 rounded-full border border-slate-200/70 p-1.5 pr-3 shadow-2xs transition-all hover:bg-slate-100/80"
                >
                  {renderAvatar()}
                  <div className="text-left leading-tight">
                    <span className="block max-w-[120px] truncate text-xs font-bold text-slate-800">
                      {userName}
                    </span>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-primary-600">
                      {roleLabel}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform group-hover:text-slate-600 ${userMenuOpen ? "rotate-180 text-primary-600" : ""}`}
                  />
                </button>

                {userMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-2 w-60 space-y-1 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xl animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {userName}
                      </p>
                      <p className="truncate text-[10px] text-slate-400">
                        {user?.email}
                      </p>
                    </div>

                    {accountMenu.map(({ to, label, icon: Icon }, i) => (
                      <Link
                        key={to}
                        to={to}
                        role="menuitem"
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors hover:bg-slate-50 hover:text-primary-600 ${
                          isRecruiter && i === 0
                            ? "text-primary-700"
                            : "text-slate-700"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-primary-600" />
                        <span>{label}</span>
                      </Link>
                    ))}

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                        }}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/login")}
                className="cursor-pointer text-xs font-bold text-slate-700 hover:text-primary-600"
              >
                Sign In
              </Button>
              <Button
                size="sm"
                onClick={() => navigate("/register")}
                className="h-10 cursor-pointer rounded-xl px-5 text-xs font-bold shadow-md shadow-primary-600/10"
              >
                Create Account
              </Button>
            </>
          )}
        </div>

        {/* Mobile / tablet: bell (when signed in) + hamburger */}
        <div className="flex items-center gap-1 lg:hidden">
          {isAuthenticated && (
            <NotificationBell mobileTopClass="top-[5.25rem]" />
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="cursor-pointer p-2 text-slate-600 hover:text-primary-600"
          >
            {mobileOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100vh-5rem)] space-y-5 overflow-y-auto border-b border-slate-100 bg-white px-4 py-5 shadow-xl lg:hidden">
          {isAuthenticated && (
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
              {renderAvatar("h-10 w-10")}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {userName}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user?.email}
                </p>
              </div>
            </div>
          )}

          <nav
            aria-label="Main"
            className="flex flex-col gap-1 text-sm font-semibold text-slate-700"
          >
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                aria-current={isActive(l.to) ? "page" : undefined}
                className={`rounded-xl px-3 py-2.5 ${isActive(l.to) ? "bg-primary-50 text-primary-700" : "hover:bg-slate-50"}`}
              >
                {l.label}
              </Link>
            ))}
            {!isAuthenticated && (
              <Link
                to="/register?role=recruiter"
                className="rounded-xl px-3 py-2.5 font-bold text-primary-600 hover:bg-primary-50"
              >
                For Employers
              </Link>
            )}
          </nav>

          {isAuthenticated ? (
            <div className="space-y-1 border-t border-slate-100 pt-4">
              {accountMenu.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Icon className="h-4 w-4 text-primary-600" /> {label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-4">
              <Button
                variant="outline"
                onClick={() => navigate("/login")}
                className="h-11 w-full cursor-pointer rounded-xl text-xs font-bold"
              >
                Sign In
              </Button>
              <Button
                onClick={() => navigate("/register")}
                className="h-11 w-full cursor-pointer rounded-xl text-xs font-bold"
              >
                Create Account
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
