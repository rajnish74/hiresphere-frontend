import React from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { PlanOptionDto } from "@/services/subscriptionService";

interface Props {
  plan: PlanOptionDto;
  cycle: "MONTHLY" | "YEARLY";
  isCurrent: boolean;
  isUpdating: boolean;
  onSelect: (code: string) => void;
}

export const PlanTierCard: React.FC<Props> = ({
  plan,
  cycle,
  isCurrent,
  isUpdating,
  onSelect,
}) => {
  const displayPrice =
    cycle === "YEARLY" ? plan.yearlyMonthlyPriceInr : plan.monthlyPriceInr;
  const isPro = plan.code === "PRO";

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
        isCurrent
          ? "border-indigo-500 bg-indigo-50/40 shadow-xs"
          : isPro
            ? "border-violet-200 bg-white shadow-2xs"
            : "border-slate-200 bg-white"
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-extrabold text-slate-900">
            {plan.displayName}
          </h4>
          {isCurrent ? (
            <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
              Active
            </span>
          ) : isPro ? (
            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-violet-700">
              Popular
            </span>
          ) : null}
        </div>

        <p className="text-xs text-slate-500">{plan.tagline}</p>

        <div className="pt-1">
          <span className="text-2xl font-black text-slate-900">
            ₹{displayPrice.toLocaleString("en-IN")}
          </span>
          <span className="text-xs font-medium text-slate-500"> / month</span>
          {cycle === "YEARLY" && displayPrice > 0 && (
            <p className="text-[11px] font-semibold text-emerald-700">
              Billed ₹{(displayPrice * 12).toLocaleString("en-IN")} / year (20%
              off)
            </p>
          )}
        </div>

        <ul className="space-y-1.5 pt-2 text-xs text-slate-700">
          {plan.features.map((feat) => (
            <li key={feat} className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-5">
        <Button
          size="sm"
          variant={isCurrent ? "outline" : "primary"}
          disabled={isCurrent || isUpdating}
          onClick={() => onSelect(plan.code)}
          className="w-full h-9 rounded-xl text-xs font-bold cursor-pointer"
        >
          {isUpdating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : isCurrent ? (
            "Current Plan"
          ) : (
            `Switch to ${plan.displayName}`
          )}
        </Button>
      </div>
    </div>
  );
};
