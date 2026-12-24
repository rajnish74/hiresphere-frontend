import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export type PaymentMethod = "UPI" | "CARD" | "NETBANKING" | "WALLET";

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

interface CheckoutPaymentPanelsProps {
  method: PaymentMethod;
  companyName: string;
  selectedUpiApp: string;
  onSelectUpiApp: (app: string) => void;
  selectedBank: string;
  onSelectBank: (bank: string) => void;
  selectedWallet: string;
  onSelectWallet: (wallet: string) => void;
}

export const CheckoutPaymentPanels: React.FC<CheckoutPaymentPanelsProps> = ({
  method,
  companyName,
  selectedUpiApp,
  onSelectUpiApp,
  selectedBank,
  onSelectBank,
  selectedWallet,
  onSelectWallet,
}) => {
  const [upiId, setUpiId] = useState("success@razorpay");
  const [upiVerified, setUpiVerified] = useState(true);
  const [cardNumber, setCardNumber] = useState("4111 1111 1111 1111");
  const [cardExpiry, setCardExpiry] = useState("12/29");
  const [cardCvv, setCardCvv] = useState("123");
  const [cardHolder, setCardHolder] = useState(
    companyName || "Recruiter Admin",
  );

  if (method === "UPI") {
    return (
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="relative inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs">
            <svg
              viewBox="0 0 20 20"
              className="h-28 w-28 text-slate-900"
              shapeRendering="crispEdges"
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
                  onClick={() => onSelectUpiApp(app)}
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
    );
  }

  if (method === "CARD") {
    return (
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
    );
  }

  if (method === "NETBANKING") {
    return (
      <div className="grid grid-cols-2 gap-2">
        {BANKS.map((bank) => (
          <button
            key={bank.code}
            type="button"
            onClick={() => onSelectBank(bank.code)}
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
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {WALLETS.map((w) => (
        <button
          key={w}
          type="button"
          onClick={() => onSelectWallet(w)}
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
  );
};
