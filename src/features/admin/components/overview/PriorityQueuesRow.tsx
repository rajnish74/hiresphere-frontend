import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Building2, Flag, Sparkles } from "lucide-react";
import type { AdminAiHealth } from "@/types/admin";

interface PriorityQueuesRowProps {
  pendingCompanies: number;
  openReports: number;
  aiHealth?: AdminAiHealth;
}

export const PriorityQueuesRow: React.FC<PriorityQueuesRowProps> = ({
  pendingCompanies,
  openReports,
  aiHealth,
}) => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <button
        type="button"
        onClick={() => navigate("/admin/companies")}
        className={`group flex cursor-pointer items-center justify-between rounded-2xl border p-4 text-left transition-all hover:shadow-xs ${
          pendingCompanies > 0
            ? "border-amber-200/80 bg-amber-50/60 hover:border-amber-300"
            : "border-slate-200/80 bg-white hover:border-primary-200"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              pendingCompanies > 0
                ? "bg-amber-100 text-amber-700"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">
              {pendingCompanies > 0
                ? `${pendingCompanies} Company ${pendingCompanies === 1 ? "Approval" : "Approvals"}`
                : "All Companies Reviewed"}
            </p>
            <p className="text-[11px] text-slate-500">
              {pendingCompanies > 0
                ? "Review pending employers"
                : "0 pending employer approvals"}
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-600" />
      </button>

      <button
        type="button"
        onClick={() => navigate("/admin/reports")}
        className={`group flex cursor-pointer items-center justify-between rounded-2xl border p-4 text-left transition-all hover:shadow-xs ${
          openReports > 0
            ? "border-rose-200/80 bg-rose-50/60 hover:border-rose-300"
            : "border-slate-200/80 bg-white hover:border-primary-200"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              openReports > 0
                ? "bg-rose-100 text-rose-700"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            <Flag className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">
              {openReports > 0
                ? `${openReports} Open ${openReports === 1 ? "Report" : "Reports"}`
                : "Report Queue Clear"}
            </p>
            <p className="text-[11px] text-slate-500">
              {openReports > 0
                ? "Investigate flagged jobs"
                : "0 open job reports"}
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-600" />
      </button>

      <button
        type="button"
        onClick={() => navigate("/admin/ai")}
        className="group flex cursor-pointer items-center justify-between rounded-2xl border border-primary-200/80 bg-primary-50/40 p-4 text-left transition-all hover:border-primary-300 hover:shadow-xs"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">
              AI Circuit: {aiHealth?.circuit ?? "Checking..."}
            </p>
            <p className="text-[11px] text-slate-500">
              {aiHealth
                ? `${aiHealth.freeSlots}/${aiHealth.concurrencyLimit} concurrency slots free`
                : "View AI health & token usage"}
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-primary-600 transition-transform group-hover:translate-x-0.5" />
      </button>
    </div>
  );
};
