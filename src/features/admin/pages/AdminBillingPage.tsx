import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Building2, CreditCard, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { adminBillingService } from "@/services/adminBillingService";
import type { PaymentLedgerItemDto } from "@/services/subscriptionService";
import { getErrorMessage } from "@/lib/errors";
import { InvoicePreviewModal } from "@/components/common/InvoicePreviewModal";
import { AdminBillingKpis } from "../components/billing/AdminBillingKpis";
import { AdminPaymentsTable } from "../components/billing/AdminPaymentsTable";
import { AdminSubscriptionsTable } from "../components/billing/AdminSubscriptionsTable";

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Billing &amp; Revenue Control
          </h1>
          <p className="text-xs text-slate-500">
            Track platform revenue, recruiter plans, pending/failed payments,
            and PDF invoices.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            summaryQ.refetch();
            subsQ.refetch();
            paymentsQ.refetch();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <AdminBillingKpis summary={summaryQ.data} />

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

      {tab === "payments" ? (
        <AdminPaymentsTable
          data={paymentsQ.data}
          isLoading={paymentsQ.isLoading}
          page={page}
          loadingInvoiceId={loadingInvoiceId}
          onPageChange={setPage}
          onPreview={handlePreview}
        />
      ) : (
        <AdminSubscriptionsTable rows={subsQ.data ?? []} />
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
