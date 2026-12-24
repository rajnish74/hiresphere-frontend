import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Eye, Receipt, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  subscriptionService,
  type CreateOrderResponse,
  type PaymentLedgerItemDto,
} from "@/services/subscriptionService";
import { getErrorMessage } from "@/lib/errors";
import { InvoicePreviewModal } from "@/components/common/InvoicePreviewModal";
import { PlanTierCard } from "./PlanTierCard";
import { SimulatedCheckoutModal } from "./SimulatedCheckoutModal";

export const BillingSubscriptionTab: React.FC = () => {
  const queryClient = useQueryClient();
  const [cycle, setCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<CreateOrderResponse | null>(
    null,
  );
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [loadingInvoiceId, setLoadingInvoiceId] = useState<number | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<{
    url: string;
    invoiceNumber: string;
  } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["recruiter", "subscription"],
    queryFn: subscriptionService.getOverview,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["recruiter", "subscription", "payments"],
    queryFn: subscriptionService.listPayments,
  });

  const refreshBilling = () => {
    queryClient.invalidateQueries({ queryKey: ["recruiter", "subscription"] });
    queryClient.invalidateQueries({
      queryKey: ["recruiter", "subscription", "payments"],
    });
  };

  const changeMutation = useMutation({
    mutationFn: (planCode: string) =>
      subscriptionService.changePlan(planCode, cycle),
    onMutate: (planCode) => setPendingPlan(planCode),
    onSuccess: (updated) => {
      queryClient.setQueryData(["recruiter", "subscription"], updated);
      toast.success(`Plan updated to ${updated.planName}!`);
      refreshBilling();
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not update subscription plan.")),
    onSettled: () => setPendingPlan(null),
  });

  const handleSelectPlan = async (planCode: string) => {
    if (planCode === "FREE") {
      changeMutation.mutate(planCode);
      return;
    }

    setPendingPlan(planCode);
    try {
      const idempotencyKey = `sub_${planCode}_${cycle}_${Date.now()}`;
      const order = await subscriptionService.createOrder(
        planCode,
        cycle,
        idempotencyKey,
      );
      if (order.alreadyCovered || order.amountPaise === 0) {
        refreshBilling();
        toast.success(
          `${planCode} plan restored at ₹0 — covered by your active paid cycle!`,
        );
        return;
      }
      setActiveOrder(order);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not start checkout."));
    } finally {
      setPendingPlan(null);
    }
  };

  const handleCheckoutSuccess = async (method: string) => {
    if (!activeOrder) return;
    setIsSubmittingCheckout(true);
    try {
      const updated = await subscriptionService.verifyPayment({
        razorpayOrderId: activeOrder.orderId,
        razorpayPaymentId: `pay_test_${method.toLowerCase()}_${Date.now()}`,
        razorpaySignature: "simulated_test_signature",
      });
      queryClient.setQueryData(["recruiter", "subscription"], updated);
      setActiveOrder(null);
      refreshBilling();
      toast.success(
        `Payment successful! ${updated.planName} activated & invoice email sent.`,
      );
    } catch (err) {
      toast.error(getErrorMessage(err, "Payment verification failed."));
    } finally {
      setIsSubmittingCheckout(false);
    }
  };

  const handleCheckoutFailure = async (reason: string) => {
    if (!activeOrder) return;
    setIsSubmittingCheckout(true);
    try {
      await subscriptionService.failPayment(activeOrder.orderId, reason);
      refreshBilling();
      toast.error("Payment marked FAILED & notification email sent.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not record payment failure."));
    } finally {
      setIsSubmittingCheckout(false);
      setActiveOrder(null);
    }
  };

  const handlePreviewInvoice = async (item: PaymentLedgerItemDto) => {
    setLoadingInvoiceId(item.id);
    try {
      const url = await subscriptionService.fetchInvoicePdfUrl(item.id);
      setPreviewInvoice({ url, invoiceNumber: item.invoiceNumber });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not load PDF invoice."));
    } finally {
      setLoadingInvoiceId(null);
    }
  };

  if (isLoading || !data) {
    return <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />;
  }

  const jobPct = Math.min(
    100,
    Math.round((data.activeJobsUsed / Math.max(1, data.maxActiveJobs)) * 100),
  );

  return (
    <div className="space-y-6">
      {/* Active Plan Summary + Live Usage */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <CreditCard className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {data.planName} · {data.companyName}
              </h3>
              <p className="text-xs text-slate-500">
                {data.billingCycle} billing
                {data.renewsAt
                  ? ` · Renews ${new Date(data.renewsAt).toLocaleDateString()}`
                  : " · No renewal charge"}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Test Mode (No Real Charge)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500">
              Active Jobs Used
            </p>
            <p className="mt-1 text-base font-extrabold text-slate-900">
              {data.activeJobsUsed} / {data.maxActiveJobs}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-indigo-600"
                style={{ width: `${jobPct}%` }}
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500">
              Team Seats
            </p>
            <p className="mt-1 text-base font-extrabold text-slate-900">
              {data.maxTeamSeats}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500">
              Monthly AI Credits
            </p>
            <p className="mt-1 text-base font-extrabold text-slate-900">
              {data.maxMonthlyAiCredits.toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      {/* Billing Cycle Toggle + Plan Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-900">Available Plans</h4>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            {(["MONTHLY", "YEARLY"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setCycle(opt)}
                className={`cursor-pointer rounded-lg px-3 py-1 transition-colors ${
                  cycle === opt
                    ? "bg-white text-indigo-700 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {opt === "MONTHLY" ? "Monthly" : "Yearly (Save 20%)"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {data.plans.map((plan) => (
            <PlanTierCard
              key={plan.code}
              plan={plan}
              cycle={cycle}
              isCurrent={data.planCode === plan.code}
              isUpdating={pendingPlan === plan.code}
              onSelect={() => handleSelectPlan(plan.code)}
            />
          ))}
        </div>
      </section>

      {/* Payment Transactions & PDF Invoices */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-indigo-600" />
          <h4 className="text-sm font-bold text-slate-900">
            Payments &amp; PDF Invoices
          </h4>
        </div>

        {payments.length === 0 ? (
          <p className="text-xs text-slate-500">
            No checkout payments yet. Upgrade to Pro or Enterprise to generate
            your first PDF invoice.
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
                          onClick={() => handlePreviewInvoice(p)}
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

      {activeOrder && (
        <SimulatedCheckoutModal
          order={activeOrder}
          companyName={data.companyName}
          isSubmitting={isSubmittingCheckout}
          onConfirmSuccess={handleCheckoutSuccess}
          onSimulateFailure={handleCheckoutFailure}
          onClose={() => setActiveOrder(null)}
        />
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
