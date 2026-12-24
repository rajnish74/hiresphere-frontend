import React from "react";
import { Eye, XCircle } from "lucide-react";
import type { PageDto } from "@/services/adminBillingService";
import type { PaymentLedgerItemDto } from "@/services/subscriptionService";

interface AdminPaymentsTableProps {
  data?: PageDto<PaymentLedgerItemDto>;
  isLoading: boolean;
  page: number;
  loadingInvoiceId: number | null;
  onPageChange: (next: number) => void;
  onPreview: (item: PaymentLedgerItemDto) => void;
}

export const AdminPaymentsTable: React.FC<AdminPaymentsTableProps> = ({
  data,
  isLoading,
  page,
  loadingInvoiceId,
  onPageChange,
  onPreview,
}) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
    {isLoading ? (
      <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
    ) : !data || data.content.length === 0 ? (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <XCircle className="h-8 w-8 text-slate-300" />
        <p className="mt-2 text-xs font-semibold text-slate-600">
          No payments found for this filter.
        </p>
      </div>
    ) : (
      <>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
                <th className="py-2 pr-3">Invoice</th>
                <th className="py-2 pr-3">Company</th>
                <th className="py-2 pr-3">Plan</th>
                <th className="py-2 pr-3">Amount</th>
                <th className="py-2 pr-3">Order / Payment ID</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.content.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-3 font-mono font-semibold text-slate-900">
                    {p.invoiceNumber}
                  </td>
                  <td className="py-2.5 pr-3 font-semibold text-slate-800">
                    {p.companyName}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-600">
                    {p.planCode} ({p.billingCycle})
                  </td>
                  <td className="py-2.5 pr-3 font-bold text-slate-900">
                    ₹{p.amountInr.toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-500">
                    <div>{p.razorpayOrderId}</div>
                    {p.razorpayPaymentId && (
                      <div className="text-emerald-700">
                        {p.razorpayPaymentId}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        p.status === "PAID"
                          ? "bg-emerald-50 text-emerald-700"
                          : p.status === "FAILED"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {p.status === "CREATED" ? "PENDING" : p.status}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-500">
                    {new Date(p.paidAt || p.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      disabled={loadingInvoiceId === p.id}
                      onClick={() => onPreview(p)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {loadingInvoiceId === p.id
                        ? "Opening..."
                        : "View / Print"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="text-slate-500">
              Page {data.page + 1} of {data.totalPages} ({data.totalElements}{" "}
              records)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => onPageChange(Math.max(0, page - 1))}
                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page + 1 >= data.totalPages}
                onClick={() => onPageChange(page + 1)}
                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </>
    )}
  </section>
);
