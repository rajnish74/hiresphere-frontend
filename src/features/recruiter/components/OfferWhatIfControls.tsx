import React from "react";
import { Loader2, SlidersHorizontal } from "lucide-react";

interface OfferWhatIfControlsProps {
  ctcLpa: string;
  workMode: string;
  expiryDays: string;
  isLoading: boolean;
  onCtcChange: (v: string) => void;
  onWorkModeChange: (v: string) => void;
  onExpiryDaysChange: (v: string) => void;
  onSimulate: () => void;
}

const WORK_MODES = ["REMOTE", "HYBRID", "ONSITE"] as const;

export const OfferWhatIfControls: React.FC<OfferWhatIfControlsProps> = ({
  ctcLpa,
  workMode,
  expiryDays,
  isLoading,
  onCtcChange,
  onWorkModeChange,
  onExpiryDaysChange,
  onSimulate,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
      <p className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
        <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
        What-If Offer Simulator
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label className="block text-[10px] font-semibold text-slate-500 mb-1">
            Proposed CTC (LPA)
          </label>
          <input
            type="number"
            min={1}
            step={0.5}
            value={ctcLpa}
            onChange={(e) => onCtcChange(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-[10px] font-semibold text-slate-500 mb-1">
            Work Mode
          </label>
          <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 gap-0.5">
            {WORK_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onWorkModeChange(mode)}
                className={`flex-1 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                  workMode === mode
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-semibold text-slate-500 mb-1">
            Offer Expiry (Days)
          </label>
          <div className="flex gap-1.5">
            <input
              type="number"
              min={1}
              max={30}
              value={expiryDays}
              onChange={(e) => onExpiryDaysChange(e.target.value)}
              className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900 text-center focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              disabled={isLoading}
              onClick={onSimulate}
              className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              {isLoading && <Loader2 className="w-3 h-3 animate-spin" />}
              Simulate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
