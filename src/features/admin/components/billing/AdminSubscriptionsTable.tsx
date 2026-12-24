import React from "react";
import type { AdminCompanySubscriptionRowDto } from "@/services/adminBillingService";

interface AdminSubscriptionsTableProps {
  rows: AdminCompanySubscriptionRowDto[];
}

export const AdminSubscriptionsTable: React.FC<
  AdminSubscriptionsTableProps
> = ({ rows }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
            <th className="py-2 pr-3">Company</th>
            <th className="py-2 pr-3">Recruiter Email</th>
            <th className="py-2 pr-3">Plan</th>
            <th className="py-2 pr-3">Cycle</th>
            <th className="py-2 pr-3">Billing Amount</th>
            <th className="py-2 pr-3">Renews At</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.companyId}>
              <td className="py-2.5 pr-3 font-bold text-slate-900">
                {row.companyName}
              </td>
              <td className="py-2.5 pr-3 text-slate-600">{row.ownerEmail}</td>
              <td className="py-2.5 pr-3">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    row.planCode === "ENTERPRISE"
                      ? "bg-purple-50 text-purple-700"
                      : row.planCode === "PRO"
                        ? "bg-indigo-50 text-indigo-700"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {row.planCode}
                </span>
              </td>
              <td className="py-2.5 pr-3 text-slate-600">{row.billingCycle}</td>
              <td className="py-2.5 pr-3 font-bold text-slate-900">
                ₹{row.priceInr.toLocaleString("en-IN")}
              </td>
              <td className="py-2.5 pr-3 text-slate-500">
                {row.renewsAt
                  ? new Date(row.renewsAt).toLocaleDateString()
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);
