import React from "react";
import {
  Activity,
  CheckCircle2,
  EyeOff,
  FileCheck2,
  ShieldAlert,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { humanizeEnum } from "@/lib/format";
import type { PlatformStats } from "@/types/admin";

interface PlatformBreakdownRowProps {
  stats: PlatformStats;
}

const APP_STAGES = [
  "APPLIED",
  "SHORTLISTED",
  "INTERVIEW",
  "OFFER",
  "HIRED",
  "REJECTED",
];

export const PlatformBreakdownRow: React.FC<PlatformBreakdownRowProps> = ({
  stats: s,
}) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="space-y-4 p-5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Users by Role & Verification
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold text-slate-500">
                Candidates
              </p>
              <p className="mt-1 text-lg font-black text-slate-900">
                {s.users.byRole?.CANDIDATE ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold text-slate-500">
                Recruiters
              </p>
              <p className="mt-1 text-lg font-black text-slate-900">
                {s.users.byRole?.RECRUITER ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold text-slate-500">
                Unverified
              </p>
              <p className="mt-1 text-lg font-black text-amber-600">
                {s.users.unverified}
              </p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Moderation Snapshot
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
              <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-500">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Drafts
              </p>
              <p className="mt-1 text-lg font-black text-slate-900">
                {s.jobs.byStatus?.DRAFT ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
              <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-500">
                <EyeOff className="h-3 w-3 text-rose-500" /> Hidden Jobs
              </p>
              <p className="mt-1 text-lg font-black text-rose-600">
                {s.jobs.hidden}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
              <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-500">
                <ShieldAlert className="h-3 w-3 text-amber-600" /> Suspended
              </p>
              <p className="mt-1 text-lg font-black text-amber-600">
                {s.companies?.SUSPENDED ?? 0}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-violet-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Application Funnel Across Platform
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-400">
            {s.applications.total} total
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {APP_STAGES.map((st) => (
            <div
              key={st}
              className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-2.5 text-center"
            >
              <p className="truncate text-[10px] font-bold uppercase text-slate-400">
                {humanizeEnum(st)}
              </p>
              <p className="mt-1 text-base font-black text-slate-900">
                {s.applications.byStatus?.[st] ?? 0}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
