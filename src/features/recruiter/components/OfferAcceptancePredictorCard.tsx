import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { offerPredictorService } from "@/services/offerPredictorService";
import type { OfferPredictionResponse } from "@/services/offerPredictorService";
import { OfferWhatIfControls } from "./OfferWhatIfControls";

interface OfferAcceptancePredictorCardProps {
  applicationId: number;
}

const BAND_STYLES: Record<string, { label: string; className: string }> = {
  HIGH_CONFIDENCE: {
    label: "High Confidence",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  MODERATE: {
    label: "Moderate Risk",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  AT_RISK: {
    label: "At Risk",
    className: "bg-rose-100 text-rose-800 border-rose-200",
  },
};

export const OfferAcceptancePredictorCard: React.FC<
  OfferAcceptancePredictorCardProps
> = ({ applicationId }) => {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<OfferPredictionResponse | null>(null);
  const [ctcLpa, setCtcLpa] = useState("");
  const [workMode, setWorkMode] = useState("HYBRID");
  const [expiryDays, setExpiryDays] = useState("7");

  const predictMutation = useMutation({
    mutationFn: (override?: {
      proposedCtcLpa?: number;
      workMode?: string;
      expiryDays?: number;
    }) => offerPredictorService.predict(applicationId, override),
    onSuccess: (data) => {
      setResult(data);
      setCtcLpa(String(data.proposedCtcLpa));
      setWorkMode(data.workMode);
      setExpiryDays(String(data.expiryDays));
    },
    onError: () => toast.error("Could not run offer acceptance prediction."),
  });

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen && !result && !predictMutation.isPending) {
      predictMutation.mutate(undefined);
    }
  };

  const handleSimulate = () => {
    predictMutation.mutate({
      proposedCtcLpa: Number(ctcLpa) > 0 ? Number(ctcLpa) : undefined,
      workMode,
      expiryDays: Number(expiryDays) > 0 ? Number(expiryDays) : undefined,
    });
  };

  const band = result
    ? (BAND_STYLES[result.riskBand] ?? BAND_STYLES.MODERATE)
    : null;

  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-3.5 space-y-3">
      <button
        type="button"
        onClick={handleToggle}
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-extrabold text-slate-900">
            Offer Acceptance Predictor
          </span>
          {result && band && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${band.className}`}
            >
              {result.acceptanceProbability}% · {band.label}
            </span>
          )}
        </div>
        <span className="text-xs font-semibold text-indigo-600 inline-flex items-center gap-1">
          {open ? "Hide" : "Analyze & Simulate"}
          {open ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </span>
      </button>

      {open && (
        <div className="space-y-3 pt-1">
          {predictMutation.isPending && !result ? (
            <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              Computing live signals...
            </div>
          ) : result ? (
            <>
              {/* Probability Bar */}
              <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Predicted Acceptance Likelihood
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    {result.acceptanceProbability}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      result.acceptanceProbability >= 75
                        ? "bg-emerald-500"
                        : result.acceptanceProbability >= 50
                          ? "bg-amber-500"
                          : "bg-rose-500"
                    }`}
                    style={{ width: `${result.acceptanceProbability}%` }}
                  />
                </div>
              </div>

              {/* What-If Simulator */}
              <OfferWhatIfControls
                ctcLpa={ctcLpa}
                workMode={workMode}
                expiryDays={expiryDays}
                isLoading={predictMutation.isPending}
                onCtcChange={setCtcLpa}
                onWorkModeChange={setWorkMode}
                onExpiryDaysChange={setExpiryDays}
                onSimulate={handleSimulate}
              />

              {/* 5 Transparent Factor Bars */}
              <div className="space-y-2">
                {result.factors.map((f) => (
                  <div
                    key={f.key}
                    className="rounded-lg bg-white border border-slate-200/80 px-3 py-2 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-800">
                        {f.label}
                      </span>
                      <span
                        className={`font-extrabold ${
                          f.status === "POSITIVE"
                            ? "text-emerald-700"
                            : f.status === "RISK"
                              ? "text-rose-600"
                              : "text-amber-700"
                        }`}
                      >
                        {f.score} / {f.maxScore}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{f.detail}</p>
                  </div>
                ))}
              </div>

              {/* AI Closing Playbook */}
              {result.closingTips.length > 0 && (
                <div className="rounded-xl bg-white border border-indigo-200/80 p-3 space-y-1.5">
                  <p className="text-[11px] font-extrabold text-indigo-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Closing Playbook ({result.aiSource})
                  </p>
                  <ul className="space-y-1 text-[11px] text-slate-700">
                    {result.closingTips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-indigo-600 font-bold">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
};
