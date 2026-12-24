import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Smartphone,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import type { CreateOrderResponse } from "@/services/subscriptionService";
import { CheckoutOrderSummary } from "./CheckoutOrderSummary";
import {
  CheckoutPaymentPanels,
  type PaymentMethod,
} from "./CheckoutPaymentPanels";

interface SimulatedCheckoutModalProps {
  order: CreateOrderResponse;
  companyName: string;
  isSubmitting: boolean;
  onConfirmSuccess: (method: string) => void;
  onSimulateFailure: (reason: string) => void;
  onClose: () => void;
}

const METHOD_TABS = [
  { id: "UPI", label: "UPI / QR", icon: Smartphone },
  { id: "CARD", label: "Card", icon: CreditCard },
  { id: "NETBANKING", label: "Netbank", icon: Building2 },
  { id: "WALLET", label: "Wallet", icon: Wallet },
] as const;

export const SimulatedCheckoutModal: React.FC<SimulatedCheckoutModalProps> = ({
  order,
  companyName,
  isSubmitting,
  onConfirmSuccess,
  onSimulateFailure,
  onClose,
}) => {
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [selectedUpiApp, setSelectedUpiApp] = useState("GPay");
  const [selectedBank, setSelectedBank] = useState("HDFC");
  const [selectedWallet, setSelectedWallet] = useState("PhonePe Wallet");
  const [secondsLeft, setSecondsLeft] = useState(299);
  const [stageMessage, setStageMessage] = useState<string | null>(null);

  const amountInr = Math.round(order.amountPaise / 100);
  const busy = isSubmitting || stageMessage !== null;

  useEffect(() => {
    const timer = window.setInterval(
      () => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, []);

  const triggerSuccess = () => {
    setStageMessage(
      method === "UPI"
        ? `Authorizing ${selectedUpiApp} UPI payment...`
        : method === "CARD"
          ? "Contacting issuing bank (3DS Test)..."
          : method === "NETBANKING"
            ? `Connecting to ${selectedBank} Netbanking...`
            : `Authorizing ${selectedWallet}...`,
    );
    window.setTimeout(() => {
      setStageMessage("Verifying HMAC-SHA256 signature...");
      window.setTimeout(() => {
        setStageMessage(null);
        onConfirmSuccess(method);
      }, 350);
    }, 450);
  };

  const triggerFailure = () => {
    setStageMessage("Simulating bank decline...");
    window.setTimeout(() => {
      setStageMessage(null);
      onSimulateFailure(
        `${method} payment declined by issuing bank (simulated)`,
      );
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-4 backdrop-blur-xs">
      <div className="relative flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl md:flex-row">
        {busy && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/92 backdrop-blur-xs p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
            <p className="mt-3 text-sm font-extrabold text-slate-900">
              {stageMessage || "Finalizing payment & generating GST invoice..."}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Please do not close this window
            </p>
          </div>
        )}

        <CheckoutOrderSummary
          order={order}
          companyName={companyName}
          secondsLeft={secondsLeft}
          busy={busy}
          onClose={onClose}
        />

        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                Payment Options
              </h3>
              <button
                type="button"
                disabled={busy}
                onClick={onClose}
                className="hidden rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 md:inline-flex cursor-pointer"
                aria-label="Close checkout"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1">
              {METHOD_TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMethod(id)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-bold transition cursor-pointer ${
                    method === id
                      ? "bg-white text-indigo-700 shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <CheckoutPaymentPanels
              method={method}
              companyName={companyName}
              selectedUpiApp={selectedUpiApp}
              onSelectUpiApp={setSelectedUpiApp}
              selectedBank={selectedBank}
              onSelectBank={setSelectedBank}
              selectedWallet={selectedWallet}
              onSelectWallet={setSelectedWallet}
            />
          </div>

          <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={triggerSuccess}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-extrabold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Pay ₹{amountInr.toLocaleString("en-IN")} Now</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={triggerFailure}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 py-2 text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60 cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Simulate Bank Decline (Test Failure)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
