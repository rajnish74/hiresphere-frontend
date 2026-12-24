import React from "react";
import { Building2, CheckCircle2, Clock, IndianRupee } from "lucide-react";
import type { AdminBillingSummaryDto } from "@/services/adminBillingService";

interface AdminBillingKpisProps {
  summary?: AdminBillingSummaryDto;
}

export const AdminBillingKpis: React.FC<AdminBillingKpisProps> = ({
  summary,
}) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs font-semibold">Total Collected Revenue</span>
        <IndianRupee className="h-4 w-4 text-emerald-600" />
      </div>
      <p className="mt-2 text-2xl font-extrabold text-slate-900">
        ₹{(summary?.totalRevenueInr ?? 0).toLocaleString("en-IN")}
      </p>
      <p className="mt-1 text-[11px] text-slate-500">
        Est. MRR: ₹{(summary?.estimatedMrrInr ?? 0).toLocaleString("en-IN")}
      </p>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs font-semibold">Paid Transactions</span>
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      </div>
      <p className="mt-2 text-2xl font-extrabold text-emerald-700">
        {summary?.paidPaymentsCount ?? 0}
      </p>
      <p className="mt-1 text-[11px] text-slate-500">Verified &amp; invoiced</p>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs font-semibold">Pending / Failed</span>
        <Clock className="h-4 w-4 text-amber-600" />
      </div>
      <p className="mt-2 text-2xl font-extrabold text-slate-900">
        <span className="text-amber-600">
          {summary?.pendingPaymentsCount ?? 0}
        </span>
        <span className="mx-1.5 text-slate-300">/</span>
        <span className="text-rose-600">
          {summary?.failedPaymentsCount ?? 0}
        </span>
      </p>
      <p className="mt-1 text-[11px] text-slate-500">
        Unfinished orders / failed attempts
      </p>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs font-semibold">Active Plan Mix</span>
        <Building2 className="h-4 w-4 text-indigo-600" />
      </div>
      <p className="mt-2 text-sm font-bold text-slate-900">
        {summary?.proPlanCount ?? 0} Pro · {summary?.enterprisePlanCount ?? 0}{" "}
        Enterprise
      </p>
      <p className="mt-1 text-[11px] text-slate-500">
        {summary?.freePlanCount ?? 0} Free ({summary?.totalCompanies ?? 0} total
        companies)
      </p>
    </div>
  </div>
);
