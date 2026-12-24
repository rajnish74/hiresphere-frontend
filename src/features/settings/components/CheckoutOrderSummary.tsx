import React from "react";
import { Clock, Lock, ShieldCheck, X } from "lucide-react";
import type { CreateOrderResponse } from "@/services/subscriptionService";

interface CheckoutOrderSummaryProps {
  order: CreateOrderResponse;
  companyName: string;
  secondsLeft: number;
  busy: boolean;
  onClose: () => void;
}

export const CheckoutOrderSummary: React.FC<CheckoutOrderSummaryProps> = ({
  order,
  companyName,
  secondsLeft,
  busy,
  onClose,
}) => {
  const amountInr = Math.round(order.amountPaise / 100);
  const baseInr = Math.round(amountInr / 1.18);
  const gstInr = amountInr - baseInr;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="flex flex-col justify-between bg-gradient-to-b from-slate-900 via-indigo-950 to-indigo-900 p-5 text-white md:w-64 md:shrink-0">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-sm font-black text-white shadow-md">
              H
            </div>
            <div>
              <p className="text-sm font-extrabold leading-tight">HireSphere</p>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                Razorpay Test Mode
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white md:hidden cursor-pointer"
            aria-label="Close checkout"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Price Summary */}
        <div className="rounded-xl border border-white/10 bg-white/8 p-3.5 space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">
            Price Summary
          </p>
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-white">
              {order.planCode} ({order.billingCycle})
            </span>
            <span className="text-xl font-black tabular-nums">
              ₹{amountInr.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="border-t border-white/10 pt-2 space-y-1 text-[11px] text-indigo-200">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{baseInr.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span>GST (18% incl.)</span>
              <span>₹{gstInr.toLocaleString("en-IN")}</span>
            </div>
            {order.creditAppliedPaise && order.creditAppliedPaise > 0 ? (
              <div className="flex justify-between font-semibold text-emerald-300">
                <span>Active Plan Credit</span>
                <span>
                  -₹
                  {Math.round(order.creditAppliedPaise / 100).toLocaleString(
                    "en-IN",
                  )}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Workspace & Order Meta */}
        <div className="space-y-1.5 text-[11px] text-indigo-200">
          <div className="flex items-center justify-between">
            <span className="text-indigo-300">Workspace</span>
            <span className="font-semibold text-white truncate max-w-[130px]">
              {companyName}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-indigo-300">Order ID</span>
            <span className="font-mono text-[10px] text-white">
              {order.orderId}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-indigo-300">Session</span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-amber-300">
              <Clock className="h-3 w-3" />
              {mm}:{ss}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-1.5 border-t border-white/10 pt-3 text-[10px] text-indigo-200/90">
        <Lock className="h-3 w-3 text-emerald-300 shrink-0" />
        <span>Secured · Idempotent · Zero Real Charge</span>
      </div>
    </div>
  );
};
