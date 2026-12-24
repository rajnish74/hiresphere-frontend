import React from "react";
import { Card } from "@/components/ui/Card";
import {
  SlidersHorizontal,
  RotateCcw,
  IndianRupee,
  Briefcase,
} from "lucide-react";
import { CustomDropdown } from "@/components/ui/CustomDropdown";

interface JobFilterSidebarProps {
  selectedJobTypes: string[];
  onJobTypeChange: (type: string) => void;
  selectedWorkModes: string[];
  onWorkModeChange: (mode: string) => void;
  selectedExperience: string;
  onExperienceChange: (exp: string) => void;
  minSalary?: number;
  onMinSalaryChange?: (salary: number) => void;
  onClear: () => void;
  facetCounts?: {
    jobTypes?: Record<string, number>;
    workModes?: Record<string, number>;
  };
}

export const JobFilterSidebar: React.FC<JobFilterSidebarProps> = ({
  selectedJobTypes,
  onJobTypeChange,
  selectedWorkModes,
  onWorkModeChange,
  selectedExperience,
  onExperienceChange,
  minSalary = 0,
  onMinSalaryChange,
  onClear,
  facetCounts,
}) => {
  const jobTypeOptions = [
    { key: "FULL_TIME", label: "Full time" },
    { key: "PART_TIME", label: "Part time" },
    { key: "INTERNSHIP", label: "Internship" },
    { key: "CONTRACT", label: "Contract" },
  ];

  const workModeOptions = [
    { key: "ONSITE", label: "Onsite" },
    { key: "HYBRID", label: "Hybrid" },
    { key: "REMOTE", label: "Remote" },
  ];

  const experienceOptions = [
    {
      value: "ALL",
      label: "Any experience level",
      sublabel: "Fresher to Senior",
    },
    {
      value: "ENTRY",
      label: "Entry Level (0 - 1 years)",
      sublabel: "Graduates & early career",
    },
    {
      value: "JUNIOR",
      label: "Junior (1 - 3 years)",
      sublabel: "Associate engineers",
    },
    {
      value: "MID",
      label: "Mid-Level (3 - 5 years)",
      sublabel: "Experienced ICs",
    },
    {
      value: "SENIOR",
      label: "Senior (5+ years)",
      sublabel: "Staff & Lead engineers",
    },
  ];

  const salaryPresets = [
    { label: "Any", value: 0 },
    { label: "₹3L+", value: 300000 },
    { label: "₹6L+", value: 600000 },
    { label: "₹10L+", value: 1000000 },
    { label: "₹15L+", value: 1500000 },
    { label: "₹20L+", value: 2000000 },
  ];

  const formattedSalary =
    minSalary === 0
      ? "Any Package"
      : `₹${(minSalary / 100000).toFixed(0)} Lakhs+ / yr`;

  return (
    <Card className="p-5 space-y-6 lg:sticky lg:top-4 shadow-xs bg-white border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-primary-600" />
          <h3 className="text-sm font-bold text-slate-900">Filters</h3>
        </div>
        <button
          onClick={onClear}
          className="text-xs font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Clear all
        </button>
      </div>

      {/* 1. Job Type */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Job Type
        </h4>
        <div className="space-y-2.5">
          {jobTypeOptions.map((item) => {
            const isChecked = selectedJobTypes.includes(item.key);
            // Real counts from GET /jobs/facets. Hidden (not invented) until loaded.
            const count = facetCounts?.jobTypes
              ? (facetCounts.jobTypes[item.key] ?? 0)
              : undefined;

            return (
              <label
                key={item.key}
                className="flex items-center justify-between text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onJobTypeChange(item.key)}
                    className="rounded text-primary-600 focus:ring-primary-500 border-slate-300 w-4 h-4 cursor-pointer"
                  />
                  <span
                    className={
                      isChecked ? "font-bold text-primary-700" : "font-medium"
                    }
                  >
                    {item.label}
                  </span>
                </div>
                {count !== undefined && (
                  <span className="text-slate-400 font-semibold text-[11px] bg-slate-50 px-2 py-0.5 rounded">
                    {count}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Work Mode */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Work Mode
        </h4>
        <div className="space-y-2.5">
          {workModeOptions.map((item) => {
            const isChecked = selectedWorkModes.includes(item.key);
            const count = facetCounts?.workModes
              ? (facetCounts.workModes[item.key] ?? 0)
              : undefined;

            return (
              <label
                key={item.key}
                className="flex items-center justify-between text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onWorkModeChange(item.key)}
                    className="rounded text-primary-600 focus:ring-primary-500 border-slate-300 w-4 h-4 cursor-pointer"
                  />
                  <span
                    className={
                      isChecked ? "font-bold text-primary-700" : "font-medium"
                    }
                  >
                    {item.label}
                  </span>
                </div>
                {count !== undefined && (
                  <span className="text-slate-400 font-semibold text-[11px] bg-slate-50 px-2 py-0.5 rounded">
                    {count}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </div>

      {/* 3. Salary Range Filter */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-primary-600" /> Min Annual
            CTC
          </h4>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
            {formattedSalary}
          </span>
        </div>

        <div className="pt-1 space-y-1">
          <input
            type="range"
            min="0"
            max="3000000"
            step="100000"
            value={minSalary}
            onChange={(e) => onMinSalaryChange?.(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-medium">
            <span>Any</span>
            <span>₹15L</span>
            <span>₹30L+</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 pt-1">
          {salaryPresets.map((preset) => {
            const isSelected = minSalary === preset.value;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onMinSalaryChange?.(preset.value)}
                className={`py-1 px-1.5 text-center text-[11px] font-semibold rounded-lg border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-primary-50 border-primary-300 text-primary-700 font-bold shadow-2xs"
                    : "bg-slate-50/70 border-slate-200/70 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Experience Level (Custom Dropdown) */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <Briefcase className="w-3.5 h-3.5 text-primary-600" /> Experience
          Level
        </h4>

        <CustomDropdown
          value={selectedExperience}
          onChange={onExperienceChange}
          options={experienceOptions}
          placeholder="Select experience level"
          direction="up"
          size="md"
        />
      </div>
    </Card>
  );
};
