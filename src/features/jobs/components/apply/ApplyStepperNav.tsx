import React from "react";
import { Check } from "lucide-react";

const STEPS = [
  { title: "Your details", desc: "Contact & expectations" },
  { title: "Resume & note", desc: "What the employer sees" },
  { title: "Review", desc: "Check and submit" },
];

export const APPLY_STEP_COUNT = STEPS.length;

export const ApplyStepperNav: React.FC<{ currentStep: number }> = ({
  currentStep,
}) => (
  <nav aria-label="Application progress">
    {/* Phones: one compact line + progress bar instead of 4 cramped circles */}
    <div className="space-y-2 sm:hidden">
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-bold text-slate-900">
          {STEPS[currentStep - 1].title}
        </p>
        <p className="text-xs font-semibold text-slate-400">
          Step {currentStep} of {STEPS.length}
        </p>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={currentStep}
      >
        <div
          className="h-full rounded-full bg-primary-600 transition-all duration-300"
          style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
        />
      </div>
    </div>

    <ol className="mx-auto hidden w-full max-w-3xl items-start justify-between py-2 sm:flex">
      {STEPS.map((s, idx) => {
        const number = idx + 1;
        const passed = currentStep > number;
        const current = currentStep === number;
        return (
          <React.Fragment key={s.title}>
            <li
              className="relative z-10 flex flex-col items-center"
              aria-current={current ? "step" : undefined}
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold transition-all duration-200 ${
                  passed
                    ? "bg-emerald-600 text-white ring-4 ring-emerald-50"
                    : current
                      ? "scale-105 bg-primary-600 text-white shadow-md shadow-primary-600/30 ring-4 ring-primary-50"
                      : "border-2 border-slate-200 bg-white text-slate-400"
                }`}
              >
                {passed ? <Check className="h-4 w-4" /> : number}
              </div>
              <div className="mt-2.5 space-y-0.5 text-center">
                <p
                  className={`text-xs font-bold ${current ? "text-primary-600" : passed ? "text-slate-900" : "text-slate-400"}`}
                >
                  {s.title}
                </p>
                <p className="text-[10px] font-medium text-slate-400">
                  {s.desc}
                </p>
              </div>
            </li>
            {idx < STEPS.length - 1 && (
              <div
                aria-hidden="true"
                className="mx-3 mt-[18px] h-0.5 flex-1 rounded-full bg-slate-200"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${passed ? "w-full bg-emerald-500" : "w-0"}`}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </ol>
  </nav>
);
