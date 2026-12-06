import React from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  Award,
  IndianRupee,
  Sparkles,
  Clock,
  Calendar,
  Check,
  X,
} from "lucide-react";
import type { SalaryPeriod } from "../../types";

interface PostJobSalarySectionProps {
  minExp: number;
  setMinExp: (v: number) => void;
  maxExp: number | undefined;
  setMaxExp: (v: number | undefined) => void;
  salaryMin: number | undefined;
  setSalaryMin: (v: number | undefined) => void;
  salaryMax: number | undefined;
  setSalaryMax: (v: number | undefined) => void;
  salaryPeriod: SalaryPeriod;
  setSalaryPeriod: (v: SalaryPeriod) => void;
}

export const PostJobSalarySection: React.FC<PostJobSalarySectionProps> = ({
  minExp,
  setMinExp,
  maxExp,
  setMaxExp,
  salaryMin,
  setSalaryMin,
  salaryMax,
  setSalaryMax,
  salaryPeriod,
  setSalaryPeriod,
}) => {
  const formatSalaryDisplay = (num?: number) => {
    if (!num || num <= 0) return null;
    if (salaryPeriod === "YEAR") {
      const lpa = (num / 100000).toFixed(1).replace(/\.0$/, "");
      return `₹${num.toLocaleString("en-IN")} / yr (${lpa} LPA)`;
    } else if (salaryPeriod === "MONTH") {
      return `₹${num.toLocaleString("en-IN")} / month`;
    } else {
      return `₹${num.toLocaleString("en-IN")} / hour`;
    }
  };

  const periodOptions: {
    value: SalaryPeriod;
    label: string;
    sub: string;
    icon: React.ReactNode;
  }[] = [
    {
      value: "YEAR",
      label: "Per Year",
      sub: "Annual CTC",
      icon: <Calendar className="w-3.5 h-3.5" />,
    },
    {
      value: "MONTH",
      label: "Per Month",
      sub: "Monthly stipend / pay",
      icon: <Calendar className="w-3.5 h-3.5" />,
    },
    {
      value: "HOUR",
      label: "Per Hour",
      sub: "Hourly contractor rate",
      icon: <Clock className="w-3.5 h-3.5" />,
    },
  ];

  const presetsByPeriod = {
    YEAR: [
      { label: "₹3 - ₹6 LPA", min: 300000, max: 600000 },
      { label: "₹6 - ₹12 LPA", min: 600000, max: 1200000 },
      { label: "₹12 - ₹20 LPA", min: 1200000, max: 2000000 },
      { label: "₹20 - ₹35 LPA", min: 2000000, max: 3500000 },
      { label: "₹35 - ₹50 LPA", min: 3500000, max: 5000000 },
    ],
    MONTH: [
      { label: "₹25k - ₹50k /mo", min: 25000, max: 50000 },
      { label: "₹50k - ₹1L /mo", min: 50000, max: 100000 },
      { label: "₹1L - ₹2L /mo", min: 100000, max: 200000 },
      { label: "₹2L - ₹3.5L /mo", min: 200000, max: 350000 },
    ],
    HOUR: [
      { label: "₹500 - ₹1,000 /hr", min: 500, max: 1000 },
      { label: "₹1,000 - ₹2,500 /hr", min: 1000, max: 2500 },
      { label: "₹2,500 - ₹5,000 /hr", min: 2500, max: 5000 },
    ],
  };

  const currentPresets = presetsByPeriod[salaryPeriod] || presetsByPeriod.YEAR;

  return (
    <Card className="p-6 bg-white border-slate-200/80 shadow-xs space-y-6">
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
          <IndianRupee className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            2. Experience & Compensation
          </h3>
          <p className="text-xs text-slate-500">
            Set seniority requirements, salary frequency, and optional
            compensation bands.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Experience Requirements */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-2">
            Experience Level (Years) <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Minimum Experience
                </span>
                <span className="text-[11px] font-bold text-primary-600">
                  {minExp === 0
                    ? "Fresher (0 Years)"
                    : `${minExp} ${minExp === 1 ? "Year" : "Years"}`}
                </span>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  min={0}
                  max={50}
                  value={minExp === 0 ? "0" : minExp || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setMinExp(val === "" ? 0 : Math.max(0, parseInt(val) || 0));
                  }}
                  className="h-11 text-sm font-semibold pl-10 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                  required
                />
                <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Maximum Experience (Optional)
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  {maxExp ? `${maxExp} Years` : "No Upper Cap"}
                </span>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  min={minExp}
                  max={50}
                  placeholder="e.g. 5 (Leave empty for no upper cap)"
                  value={maxExp ?? ""}
                  onChange={(e) =>
                    setMaxExp(
                      e.target.value ? parseInt(e.target.value) : undefined,
                    )
                  }
                  className="h-11 text-sm font-semibold pl-10 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                />
                <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Salary Frequency Selector */}
        <div className="pt-2 border-t border-slate-100">
          <label className="text-xs font-bold text-slate-700 block mb-2">
            Salary Rate / Frequency
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {periodOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSalaryPeriod(opt.value)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  salaryPeriod === opt.value
                    ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20 shadow-xs"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    {opt.icon}
                    <span>{opt.label}</span>
                  </div>
                  {salaryPeriod === opt.value && (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                  {opt.sub}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Salary Min / Max Range Inputs */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-700">
              Compensation Range (INR - Optional)
            </label>
            <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              {salaryPeriod === "YEAR"
                ? "Annual CTC"
                : salaryPeriod === "MONTH"
                  ? "Monthly stipend / pay"
                  : "Hourly contractor rate"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Min Salary */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Minimum Salary
                </span>
                {salaryMin && (
                  <span className="text-[11px] font-bold text-emerald-600">
                    {formatSalaryDisplay(salaryMin)}
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  type="number"
                  min={0}
                  step={
                    salaryPeriod === "YEAR"
                      ? 50000
                      : salaryPeriod === "MONTH"
                        ? 5000
                        : 100
                  }
                  placeholder={
                    salaryPeriod === "YEAR"
                      ? "e.g. 800000 (Optional)"
                      : salaryPeriod === "MONTH"
                        ? "e.g. 50000 (Optional)"
                        : "e.g. 1500 (Optional)"
                  }
                  value={salaryMin ?? ""}
                  onChange={(e) =>
                    setSalaryMin(
                      e.target.value ? parseFloat(e.target.value) : undefined,
                    )
                  }
                  className="h-11 text-sm font-semibold pl-10 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                />
                <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Max Salary */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Maximum Salary
                </span>
                {salaryMax && (
                  <span className="text-[11px] font-bold text-emerald-600">
                    {formatSalaryDisplay(salaryMax)}
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  type="number"
                  min={salaryMin || 0}
                  step={
                    salaryPeriod === "YEAR"
                      ? 50000
                      : salaryPeriod === "MONTH"
                        ? 5000
                        : 100
                  }
                  placeholder={
                    salaryPeriod === "YEAR"
                      ? "e.g. 1800000 (Optional)"
                      : salaryPeriod === "MONTH"
                        ? "e.g. 100000 (Optional)"
                        : "e.g. 3000 (Optional)"
                  }
                  value={salaryMax ?? ""}
                  onChange={(e) =>
                    setSalaryMax(
                      e.target.value ? parseFloat(e.target.value) : undefined,
                    )
                  }
                  className="h-11 text-sm font-semibold pl-10 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                />
                <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Quick Preset Buttons & Clear Option */}
          <div className="flex items-center justify-between gap-2 flex-wrap mt-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Quick presets:
              </span>
              {currentPresets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setSalaryMin(preset.min);
                    setSalaryMax(preset.max);
                  }}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    salaryMin === preset.min && salaryMax === preset.max
                      ? "bg-emerald-50 text-emerald-700 border-emerald-300 font-bold"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {(salaryMin != null || salaryMax != null) && (
              <button
                type="button"
                onClick={() => {
                  setSalaryMin(undefined);
                  setSalaryMax(undefined);
                }}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/70 border border-rose-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                <span>Clear Salary</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
