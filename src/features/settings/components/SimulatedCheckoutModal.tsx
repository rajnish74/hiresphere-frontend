import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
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

type PaymentMethod = "UPI" | "CARD" | "NETBANKING" | "WALLET";

const UPI_APPS = ["GPay", "PhonePe", "Paytm", "BHIM"] as const;
const BANKS = [
  { code: "HDFC", name: "HDFC Bank" },
  { code: "ICICI", name: "ICICI Bank" },
  { code: "SBI", name: "State Bank of India" },
  { code: "AXIS", name: "Axis Bank" },
  { code: "KOTAK", name: "Kotak Mahindra" },
  { code: "YES", name: "Yes Bank" },
] as const;
const WALLETS = [
  "PhonePe Wallet",
  "Amazon Pay",
  "Paytm Wallet",
  "Mobikwik",
] as const;

// Deterministic QR matrix for crisp Razorpay-style UPI QR display
const QR_PATTERN = [
  "11111110101101111111",
  "10000010010001000001",
  "10111010111001011101",
  "10111010001101011101",
  "10111010101001011101",
  "10000010010101000001",
  "11111110101011111111",
  "00000000110100000000",
  "10110111001011010110",
  "01001000110100101001",
  "11011011000011011010",
  "00100100100100100101",
  "10111011011010110110",
  "00000000101010001001",
  "11111110010101101101",
  "10000010101010010010",
  "10111010110111011011",
  "10111010001000100101",
  "10000010110101011000",
  "11111110011010100111",
];

const UpiQrGraphic: React.FC = () => (
  <div className="relative inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs">
    <svg
      viewBox="0 0 20 20"
      className="h-28 w-28 text-slate-900"
      shapeRendering="crispEdges"
      aria-label="Test UPI QR Code"
    >
      {QR_PATTERN.map((row, y) =>
        row
          .split("")
          .map((cell, x) =>
            cell === "1" ? (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill="currentColor"
              />
            ) : null,
          ),
      )}
    </svg>
    <div className="absolute flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-xs font-black text-white shadow-sm">
      ₹
    </div>
  </div>
);

export const SimulatedCheckoutModal: React.FC<SimulatedCheckoutModalProps> = ({
  order,
  companyName,
  isSubmitting,
  onConfirmSuccess,
  onSimulateFailure,
  onClose,
}) => {
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [selectedUpiApp, setSelectedUpiApp] = useState<string>("GPay");
  const [upiId, setUpiId] = useState("success@razorpay");
  const [upiVerified, setUpiVerified] = useState(true);

  const [cardNumber, setCardNumber] = useState("4111 1111 1111 1111");
  const [cardExpiry, setCardExpiry] = useState("12/29");
  const [cardCvv, setCardCvv] = useState("123");
  const [cardHolder, setCardHolder] = useState(
    companyName || "Recruiter Admin",
  );

  const [selectedBank, setSelectedBank] = useState<string>("HDFC");
  const [selectedWallet, setSelectedWallet] =
    useState<string>("PhonePe Wallet");

  const [secondsLeft, setSecondsLeft] = useState(299);
  const [stageMessage, setStageMessage] = useState<string | null>(null);

  const amountInr = Math.round(order.amountPaise / 100);
  const baseInr = Math.round(amountInr / 1.18);
  const gstInr = amountInr - baseInr;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const busy = isSubmitting || stageMessage !== null;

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
        {/* Processing Overlay */}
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

        {/* Left Branded Order Summary Rail (Razorpay Style) */}
        <div className="flex flex-col justify-between bg-gradient-to-b from-slate-900 via-indigo-950 to-indigo-900 p-5 text-white md:w-64 md:shrink-0">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-sm font-black text-white shadow-md">
                  H
                </div>
                <div>
                  <p className="text-sm font-extrabold leading-tight">
                    HireSphere
                  </p>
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

        {/* Right Payment Methods Panel */}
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

            {/* 4 Indian Payment Method Tabs */}
            <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: "UPI", label: "UPI / QR", icon: Smartphone },
                  { id: "CARD", label: "Card", icon: CreditCard },
                  { id: "NETBANKING", label: "Netbank", icon: Building2 },
                  { id: "WALLET", label: "Wallet", icon: Wallet },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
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

            {/* TAB 1: UPI / QR */}
            {method === "UPI" && (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <UpiQrGraphic />
                  <div className="space-y-2 text-center sm:text-left">
                    <p className="text-xs font-extrabold text-slate-900">
                      Scan &amp; Pay with any UPI App
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Instant activation · PDF GST invoice emailed automatically
                    </p>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-0.5">
                      {UPI_APPS.map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setSelectedUpiApp(app)}
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold cursor-pointer transition ${
                            selectedUpiApp === app
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    Or enter UPI ID / VPA
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        setUpiVerified(false);
                      }}
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                      placeholder="yourname@okhdfcbank"
                    />
                    <button
                      type="button"
                      onClick={() => setUpiVerified(upiId.includes("@"))}
                      className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                    >
                      Verify
                    </button>
                  </div>
                  {upiVerified && (
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified VPA · Test Sandbox Bank
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: CARD */}
            {method === "CARD" && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-600">
                    Visa · Mastercard · RuPay
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCardNumber("4111 1111 1111 1111");
                      setCardExpiry("12/29");
                      setCardCvv("123");
                    }}
                    className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
                  >
                    Auto-fill Visa Test Card
                  </button>
                </div>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="Card Number"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="MM/YY"
                    className="rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                  <input
                    type="password"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    placeholder="CVV"
                    maxLength={4}
                    className="rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="Cardholder Name"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}

            {/* TAB 3: NETBANKING */}
            {method === "NETBANKING" && (
              <div className="grid grid-cols-2 gap-2">
                {BANKS.map((bank) => (
                  <button
                    key={bank.code}
                    type="button"
                    onClick={() => setSelectedBank(bank.code)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition cursor-pointer ${
                      selectedBank === bank.code
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{bank.name}</span>
                    {selectedBank === bank.code && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* TAB 4: WALLET */}
            {method === "WALLET" && (
              <div className="grid grid-cols-2 gap-2">
                {WALLETS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setSelectedWallet(w)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition cursor-pointer ${
                      selectedWallet === w
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{w}</span>
                    {selectedWallet === w && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Primary Pay + Test Decline Controls */}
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
