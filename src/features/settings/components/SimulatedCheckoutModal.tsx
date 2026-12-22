import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
  XCircle,
} from "lucide-react";
import type { CreateOrderResponse } from "@/services/subscriptionService";

interface SimulatedCheckoutModalProps {
  order: CreateOrderResponse;
  companyName: string;
  isSubmitting: boolean;
  onConfirmSuccess: (method: string) => void;
  onSimulateFailure: (reason: string) => void;
  onClose: () => void;
}

export const SimulatedCheckoutModal: React.FC<SimulatedCheckoutModalProps> = ({
  order,
  companyName,
  isSubmitting,
  onConfirmSuccess,
  onSimulateFailure,
  onClose,
}) => {
  const [method, setMethod] = useState<"UPI" | "CARD">("UPI");
  const [upiId, setUpiId] = useState("success@razorpay");

  const amountInr = Math.round(order.amountPaise / 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Razorpay-style Brand Header */}
        <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                <ShieldCheck className="h-3 w-3 text-emerald-300" />
                HireSphere Test Checkout
              </span>
              <h3 className="mt-2 text-lg font-black tracking-tight">
                {order.planCode} Plan ({order.billingCycle})
              </h3>
              <p className="text-xs text-indigo-100">{companyName}</p>
            </div>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
              aria-label="Close checkout"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 flex items-baseline justify-between border-t border-white/15 pt-3">
            <span className="text-xs text-indigo-100">Amount Payable</span>
            <span className="text-2xl font-black tabular-nums">
              ₹{amountInr.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600 border border-slate-100">
            <span>Order ID</span>
            <span className="font-mono font-semibold text-slate-800">
              {order.orderId}
            </span>
          </div>

          {/* Payment Method Tabs */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMethod("UPI")}
              className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                method === "UPI"
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Smartphone className="h-4 w-4" />
              <span>UPI / QR</span>
            </button>

            <button
              type="button"
              onClick={() => setMethod("CARD")}
              className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                method === "CARD"
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <CreditCard className="h-4 w-4" />
              <span>Test Card</span>
            </button>
          </div>

          {method === "UPI" ? (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-700">
                Test UPI ID
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                placeholder="success@razorpay"
              />
              <p className="text-[11px] text-slate-400">
                Simulated Razorpay sandbox — no real money will be charged.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
              <p className="font-mono font-bold text-slate-800">
                4111 •••• •••• 1111
              </p>
              <p className="text-[11px] text-slate-500">
                Visa Test Card · Exp 12/29 · CVV 123
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onConfirmSuccess(method)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              <span>
                {isSubmitting
                  ? "Verifying Payment..."
                  : `Pay ₹${amountInr.toLocaleString("en-IN")} (Simulate Success)`}
              </span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() =>
                onSimulateFailure("Bank declined transaction (simulated)")
              }
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60 cursor-pointer"
            >
              <XCircle className="h-4 w-4" />
              <span>Simulate Payment Failure</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-[10px] text-slate-400">
            <Lock className="h-3 w-3" />
            <span>
              Idempotent order &amp; server-side signature verification
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
