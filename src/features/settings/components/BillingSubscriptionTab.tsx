import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Receipt, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  subscriptionService,
  type CreateOrderResponse,
  type SubscriptionOverviewDto,
} from "@/services/subscriptionService";
import { getErrorMessage } from "@/lib/errors";
import { PlanTierCard } from "./PlanTierCard";
import { SimulatedCheckoutModal } from "./SimulatedCheckoutModal";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function openRazorpayModal(
  order: CreateOrderResponse,
  companyName: string,
): Promise<{
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}> {
  return new Promise((resolve, reject) => {
    if (!window.Razorpay) {
      reject(new Error("Razorpay Checkout SDK could not be loaded."));
      return;
    }
    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amountPaise,
      currency: order.currency,
      name: "HireSphere",
      description: `${order.planCode} Plan (${order.billingCycle}) — ${companyName}`,
      order_id: order.orderId,
      handler: (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => resolve(response),
      modal: {
        ondismiss: () => reject(new Error("Payment checkout cancelled.")),
      },
      theme: { color: "#4f46e5" },
    });
    rzp.open();
  });
}

export const BillingSubscriptionTab: React.FC = () => {
  const queryClient = useQueryClient();
  const [cycle, setCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);
  const [simOrder, setSimOrder] = useState<CreateOrderResponse | null>(null);
  const [isVerifyingSim, setIsVerifyingSim] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["recruiter", "subscription"],
    queryFn: subscriptionService.getOverview,
  });

  const upgradeMutation = useMutation({
    mutationFn: async (
      planCode: string,
    ): Promise<SubscriptionOverviewDto | null> => {
      if (planCode.toUpperCase() === "FREE") {
        return subscriptionService.changePlan("FREE", cycle);
      }

      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? `hs_${crypto.randomUUID()}`
          : `hs_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      const order = await subscriptionService.createOrder(
        planCode,
        cycle,
        idempotencyKey,
      );

      if (order.simulatedTestMode || !order.keyId) {
        setSimOrder(order);
        return null;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error("Could not load Razorpay Checkout script.");
      }

      const checkoutRes = await openRazorpayModal(
        order,
        data?.companyName ?? "Workspace",
      );

      return subscriptionService.verifyPayment({
        razorpayOrderId: checkoutRes.razorpay_order_id,
        razorpayPaymentId: checkoutRes.razorpay_payment_id,
        razorpaySignature: checkoutRes.razorpay_signature,
      });
    },
    onMutate: (planCode) => setPendingPlan(planCode),
    onSuccess: (updated) => {
      if (!updated) return;
      queryClient.setQueryData(["recruiter", "subscription"], updated);
      toast.success(`Plan activated: ${updated.planName} (Test Mode)!`);
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not complete plan upgrade.")),
    onSettled: () => setPendingPlan(null),
  });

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
            Razorpay Test Mode
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-slate-600">Active Job Posts</span>
              <span className="text-slate-900">
                {data.activeJobsUsed} / {data.maxActiveJobs}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full ${
                  jobPct >= 90 ? "bg-rose-500" : "bg-indigo-600"
                }`}
                style={{ width: `${jobPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500">
              Total Applications
            </p>
            <p className="mt-1 text-lg font-black text-slate-900">
              {data.totalApplicationsCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500">
              Interviews &amp; AI Limit
            </p>
            <p className="mt-1 text-lg font-black text-slate-900">
              {data.interviewsScheduledCount}{" "}
              <span className="text-xs font-semibold text-slate-500">
                · {data.maxMonthlyAiCredits.toLocaleString("en-IN")} AI/mo
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Billing Cycle Toggle + 3-Tier Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900">
            Choose Workspace Plan
          </h4>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
            {(["MONTHLY", "YEARLY"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setCycle(option)}
                className={`cursor-pointer rounded-lg px-3 py-1 transition ${
                  cycle === option
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {option === "MONTHLY" ? "Monthly" : "Yearly (-20%)"}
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
              isCurrent={
                data.planCode === plan.code && data.billingCycle === cycle
              }
              isUpdating={
                upgradeMutation.isPending && pendingPlan === plan.code
              }
              onSelect={(code) => upgradeMutation.mutate(code)}
            />
          ))}
        </div>
      </div>

      {/* Audit / Billing History */}
      {data.history.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Receipt className="h-4 w-4 text-slate-500" />
            Billing &amp; Plan History
          </div>

          <div className="divide-y divide-slate-100">
            {data.history.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-800">
                    {ev.fromPlan ? `${ev.fromPlan} → ${ev.toPlan}` : ev.toPlan}{" "}
                    <span className="text-[11px] font-medium text-slate-400">
                      ({ev.billingCycle})
                    </span>
                  </p>
                  {ev.note && (
                    <p className="text-[11px] text-slate-500">{ev.note}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">
                    ₹{ev.amountInr.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {new Date(ev.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Razorpay-style Simulated Test Checkout Modal */}
      {simOrder && (
        <SimulatedCheckoutModal
          order={simOrder}
          companyName={data.companyName}
          isSubmitting={isVerifyingSim}
          onClose={() => setSimOrder(null)}
          onSimulateFailure={(reason) => {
            setSimOrder(null);
            toast.error(`Payment failed: ${reason}`);
          }}
          onConfirmSuccess={async (method) => {
            setIsVerifyingSim(true);
            try {
              const updated = await subscriptionService.verifyPayment({
                razorpayOrderId: simOrder.orderId,
                razorpayPaymentId: `pay_test_${method.toLowerCase()}_${Date.now()}`,
                razorpaySignature: "simulated_test_signature",
              });
              queryClient.setQueryData(["recruiter", "subscription"], updated);
              setSimOrder(null);
              toast.success(
                `Payment verified! ${updated.planName} is now active.`,
              );
            } catch (err) {
              toast.error(getErrorMessage(err, "Payment verification failed."));
            } finally {
              setIsVerifyingSim(false);
            }
          }}
        />
      )}
    </div>
  );
};
