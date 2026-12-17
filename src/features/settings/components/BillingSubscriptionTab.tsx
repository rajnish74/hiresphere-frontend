import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Receipt, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { subscriptionService } from "@/services/subscriptionService";
import { getErrorMessage } from "@/lib/errors";
import { PlanTierCard } from "./PlanTierCard";

export const BillingSubscriptionTab: React.FC = () => {
  const queryClient = useQueryClient();
  const [cycle, setCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["recruiter", "subscription"],
    queryFn: subscriptionService.getOverview,
  });

  const changeMutation = useMutation({
    mutationFn: (planCode: string) =>
      subscriptionService.changePlan(planCode, cycle),
    onMutate: (planCode) => setPendingPlan(planCode),
    onSuccess: (updated) => {
      queryClient.setQueryData(["recruiter", "subscription"], updated);
      toast.success(`Plan updated to ${updated.planName} (Test Mode)!`);
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not update subscription plan.")),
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
            Test Mode (No Real Charge)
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
              isUpdating={changeMutation.isPending && pendingPlan === plan.code}
              onSelect={(code) => changeMutation.mutate(code)}
            />
          ))}
        </div>
      </div>

      {/* Audit / Billing History */}
      {data.history.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Receipt className="h-4 w-4 text-slate-500" />
            Plan Change History (Test Mode)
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
    </div>
  );
};
