import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  IndianRupee,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { adminBillingService } from "@/services/adminBillingService";
import type { PaymentLedgerItemDto } from "@/services/subscriptionService";
import { getErrorMessage } from "@/lib/errors";
import { InvoicePreviewModal } from "@/components/common/InvoicePreviewModal";

export const AdminBillingPage: React.FC = () => {
  const [tab, setTab] = useState<"payments" | "subscriptions">("payments");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PAID" | "CREATED" | "FAILED"
  >("ALL");
  const [page, setPage] = useState(0);
  const [loadingInvoiceId, setLoadingInvoiceId] = useState<number | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<{
    url: string;
    invoiceNumber: string;
  } | null>(null);

  const summaryQ = useQuery({
    queryKey: ["admin", "billing", "summary"],
    queryFn: adminBillingService.getSummary,
  });

  const subsQ = useQuery({
    queryKey: ["admin", "billing", "subscriptions"],
    queryFn: adminBillingService.listSubscriptions,
  });

  const paymentsQ = useQuery({
    queryKey: ["admin", "billing", "payments", statusFilter, page],
    queryFn: () => adminBillingService.listPayments(statusFilter, page, 20),
  });

  const handleRefresh = () => {
    summaryQ.refetch();
    subsQ.refetch();
    paymentsQ.refetch();
  };

  const handlePreview = async (item: PaymentLedgerItemDto) => {
    setLoadingInvoiceId(item.id);
    try {
      const url = await adminBillingService.fetchInvoicePdfUrl(item.id);
      setPreviewInvoice({ url, invoiceNumber: item.invoiceNumber });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not load invoice PDF."));
    } finally {
      setLoadingInvoiceId(null);
    }
  };

  const summary = summaryQ.data;
  const paymentsPage = paymentsQ.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Billing &amp; Revenue Control
          </h1>
          <p className="text-xs text-slate-500">
            Track platform revenue, recruiter subscription plans, pending/failed
            payments, and PDF invoices.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">
              Total Collected Revenue
            </span>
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
          <p className="mt-1 text-[11px] text-slate-500">
            Verified &amp; invoiced
          </p>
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
            {summary?.proPlanCount ?? 0} Pro ·{" "}
            {summary?.enterprisePlanCount ?? 0} Enterprise
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {summary?.freePlanCount ?? 0} Free ({summary?.totalCompanies ?? 0}{" "}
            total companies)
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("payments")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 ${
              tab === "payments"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            Payment Ledger
          </button>
          <button
            type="button"
            onClick={() => setTab("subscriptions")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 ${
              tab === "subscriptions"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            Company Plans ({subsQ.data?.length ?? 0})
          </button>
        </div>

        {tab === "payments" && (
          <div className="inline-flex items-center gap-1.5">
            {(["ALL", "PAID", "CREATED", "FAILED"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatusFilter(s);
                  setPage(0);
                }}
                className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold ${
                  statusFilter === s
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {s === "CREATED" ? "PENDING" : s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab 1: Payment Ledger */}
      {tab === "payments" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          {paymentsQ.isLoading ? (
            <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
          ) : !paymentsPage || paymentsPage.content.length === 0 ? (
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
                    {paymentsPage.content.map((p) => (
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
                            onClick={() => handlePreview(p)}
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

              {paymentsPage.totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-500">
                    Page {paymentsPage.page + 1} of {paymentsPage.totalPages} (
                    {paymentsPage.totalElements} records)
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page === 0}
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page + 1 >= paymentsPage.totalPages}
                      onClick={() => setPage((p) => p + 1)}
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
      )}

      {/* Tab 2: Company Subscriptions */}
      {tab === "subscriptions" && (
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
                {(subsQ.data ?? []).map((row) => (
                  <tr key={row.companyId}>
                    <td className="py-2.5 pr-3 font-bold text-slate-900">
                      {row.companyName}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {row.ownerEmail}
                    </td>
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
                    <td className="py-2.5 pr-3 text-slate-600">
                      {row.billingCycle}
                    </td>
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
      )}

      {previewInvoice && (
        <InvoicePreviewModal
          blobUrl={previewInvoice.url}
          invoiceNumber={previewInvoice.invoiceNumber}
          onClose={() => setPreviewInvoice(null)}
        />
      )}
    </div>
  );
};

export default AdminBillingPage;
