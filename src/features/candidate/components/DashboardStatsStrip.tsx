import React from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Send,
  type LucideIcon,
} from "lucide-react";

interface Stats {
  total: number;
  inProgress: number;
  offers: number;
  savedJobs: number;
  appliedThisWeek: number;
}

const Tile: React.FC<{
  to: string;
  icon: LucideIcon;
  tone: string;
  label: string;
  value: number;
  hint?: string;
}> = ({ to, icon: Icon, tone, label, value, hint }) => (
  <Link
    to={to}
    className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-all hover:border-primary-200 hover:shadow-md"
  >
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
    >
      <Icon className="h-5 w-5" />
    </div>
    <div className="min-w-0">
      <p className="text-2xl font-extrabold leading-none text-slate-900">
        {value}
      </p>
      <p className="mt-1 truncate text-xs font-semibold text-slate-500">
        {label}
      </p>
      {hint && (
        <p className="truncate text-[10px] font-medium text-emerald-600">
          {hint}
        </p>
      )}
    </div>
  </Link>
);

/** Four compact numbers. Each one is a shortcut to the page that explains it. */
export const DashboardStatsStrip: React.FC<{ stats: Stats }> = ({ stats }) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <Tile
      to="/applications"
      icon={Send}
      tone="bg-primary-50 text-primary-600"
      label="Applications"
      value={stats.total}
      hint={
        stats.appliedThisWeek > 0
          ? `+${stats.appliedThisWeek} this week`
          : undefined
      }
    />
    <Tile
      to="/applications"
      icon={Clock}
      tone="bg-violet-50 text-violet-600"
      label="In progress"
      value={stats.inProgress}
    />
    <Tile
      to="/applications"
      icon={CheckCircle2}
      tone="bg-emerald-50 text-emerald-600"
      label="Offers & hires"
      value={stats.offers}
    />
    <Tile
      to="/saved-jobs"
      icon={Bookmark}
      tone="bg-amber-50 text-amber-600"
      label="Saved jobs"
      value={stats.savedJobs}
    />
  </div>
);
