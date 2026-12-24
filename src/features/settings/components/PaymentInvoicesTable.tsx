import React from "react";
import { Eye, Receipt } from "lucide-react";
import type { PaymentLedgerItemDto } from "@/services/subscriptionService";

interface PaymentInvoicesTableProps {
  payments: PaymentLedgerItemDto[];
  loadingInvoiceId: number | null;
  onPreview: (item: PaymentLedgerItemDto) => void;
}

export const PaymentInvoicesTable: React.FC<PaymentInvoicesTableProps> = ({
  payments,
  loadingInvoiceId,
  onPreview,
}) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
    <div className="flex items-center gap-2">
      <Receipt className="h-4 w-4 text-indigo-600" />
      <h4 className="text-sm font-bold text-slate-900">
        Payments &amp; PDF Invoices
      </h4>
    </div>

    {payments.length === 0 ? (
      <p className="text-xs text-slate-500">
        No checkout payments yet. Upgrade to Pro or Enterprise to generate your
        first PDF invoice.
      </p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
              <th className="py-2 pr-3">Invoice</th>
              <th className="py-2 pr-3">Plan</th>
              <th className="py-2 pr-3">Amount</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 pr-3">Date</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="py-2.5 pr-3 font-mono font-semibold text-slate-800">
                  {p.invoiceNumber}
                </td>
                <td className="py-2.5 pr-3 font-medium text-slate-700">
                  {p.planCode} ({p.billingCycle})
                </td>
                <td className="py-2.5 pr-3 font-bold text-slate-900">
                  ₹{p.amountInr.toLocaleString("en-IN")}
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
                    {p.status}
                  </span>
                </td>
                <td className="py-2.5 pr-3 text-slate-500">
                  {new Date(p.paidAt || p.createdAt).toLocaleDateString()}
                </td>
                <td className="py-2.5 text-right">
                  {p.status === "PAID" ? (
                    <button
                      type="button"
                      disabled={loadingInvoiceId === p.id}
                      onClick={() => onPreview(p)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {loadingInvoiceId === p.id
                        ? "Opening..."
                        : "View / Print"}
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
);
