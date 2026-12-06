import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { apiClient } from "@/services/apiClient";

interface SpamFlag {
  type: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  detail: string;
  targetId: number;
}

interface SpamGuardReport {
  totalFlags: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  flags: SpamFlag[];
}

const SEV_BADGE: Record<string, string> = {
  HIGH: "bg-red-50 text-red-700 border-red-200",
  MEDIUM: "bg-amber-50 text-amber-700 border-amber-200",
  LOW: "bg-blue-50 text-blue-700 border-blue-200",
};

export const AdminSpamGuardCard: React.FC = () => {
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin", "spam-guard"],
    queryFn: async () => {
      const res = await apiClient.get("/admin/compliance/spam-guard");
      return (res.data?.data ?? res.data) as SpamGuardReport;
    },
  });

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Spam &amp; Duplicate Job Guard
            </h3>
            <p className="text-xs text-slate-500">
              Automated detection of duplicate openings, scam wording, and
              missing company domains.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          Re-scan
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 py-6 text-xs text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-primary-600" /> Scanning
          active listings...
        </div>
      ) : !data || data.totalFlags === 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          All clear! No duplicate jobs or suspicious scam patterns detected.
        </div>
      ) : (
        <div className="space-y-2.5">
          {data.flags.map((flag, idx) => (
            <div
              key={`${flag.type}-${flag.targetId}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-xs"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      SEV_BADGE[flag.severity] ?? SEV_BADGE.LOW
                    }`}
                  >
                    {flag.severity}
                  </span>
                  <span className="font-bold text-slate-900">{flag.title}</span>
                </div>
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <AlertTriangle className="h-3 w-3 shrink-0 text-amber-500" />
                  {flag.detail}
                </p>
              </div>

              <Link
                to={
                  flag.type === "MISSING_DOMAIN"
                    ? "/admin/companies"
                    : "/admin/jobs"
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-primary-700 hover:bg-primary-50"
              >
                Review <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
