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

const STAGE_META: {
  key: string;
  card: string;
  label: string;
  num: string;
  bar: string;
}[] = [
  {
    key: "APPLIED",
    card: "border-indigo-200/70 bg-indigo-50/40",
    label: "text-indigo-600",
    num: "text-indigo-900",
    bar: "bg-indigo-500",
  },
  {
    key: "SHORTLISTED",
    card: "border-sky-200/70 bg-sky-50/40",
    label: "text-sky-600",
    num: "text-sky-900",
    bar: "bg-sky-500",
  },
  {
    key: "INTERVIEW",
    card: "border-violet-200/70 bg-violet-50/40",
    label: "text-violet-600",
    num: "text-violet-900",
    bar: "bg-violet-500",
  },
  {
    key: "OFFER",
    card: "border-amber-200/70 bg-amber-50/40",
    label: "text-amber-600",
    num: "text-amber-900",
    bar: "bg-amber-500",
  },
  {
    key: "HIRED",
    card: "border-emerald-200/70 bg-emerald-50/40",
    label: "text-emerald-600",
    num: "text-emerald-900",
    bar: "bg-emerald-500",
  },
  {
    key: "REJECTED",
    card: "border-rose-200/70 bg-rose-50/40",
    label: "text-rose-600",
    num: "text-rose-900",
    bar: "bg-rose-500",
  },
];

export const PlatformBreakdownRow: React.FC<PlatformBreakdownRowProps> = ({
  stats: s,
}) => {
  const totalApps = Math.max(1, s.applications.total || 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="space-y-4 p-5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Users by Role &amp; Verification
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3">
              <p className="text-[11px] font-semibold text-indigo-600">
                Candidates
              </p>
              <p className="mt-1 text-lg font-black text-indigo-950">
                {s.users.byRole?.CANDIDATE ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-violet-100 bg-violet-50/40 p-3">
              <p className="text-[11px] font-semibold text-violet-600">
                Recruiters
              </p>
              <p className="mt-1 text-lg font-black text-violet-950">
                {s.users.byRole?.RECRUITER ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-3">
              <p className="text-[11px] font-semibold text-amber-700">
                Unverified
              </p>
              <p className="mt-1 text-lg font-black text-amber-700">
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
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
              <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> Drafts
              </p>
              <p className="mt-1 text-lg font-black text-emerald-950">
                {s.jobs.byStatus?.DRAFT ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-3">
              <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-rose-600">
                <EyeOff className="h-3 w-3" /> Hidden Jobs
              </p>
              <p className="mt-1 text-lg font-black text-rose-700">
                {s.jobs.hidden}
              </p>
            </div>
            <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-3">
              <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-amber-700">
                <ShieldAlert className="h-3 w-3" /> Suspended
              </p>
              <p className="mt-1 text-lg font-black text-amber-700">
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
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            {s.applications.total} total
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {STAGE_META.map((st) => {
            const count = s.applications.byStatus?.[st.key] ?? 0;
            const pct = Math.round((count / totalApps) * 100);
            return (
              <div
                key={st.key}
                className={`rounded-xl border p-3 text-center ${st.card}`}
              >
                <p
                  className={`truncate text-[10px] font-extrabold uppercase ${st.label}`}
                >
                  {humanizeEnum(st.key)}
                </p>
                <p className={`mt-1 text-lg font-black ${st.num}`}>{count}</p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/80">
                  <div
                    className={`h-full rounded-full ${st.bar}`}
                    style={{ width: `${count > 0 ? Math.max(12, pct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
