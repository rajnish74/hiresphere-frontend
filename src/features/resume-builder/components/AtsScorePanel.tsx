import React, { useMemo } from "react";
import {
  ScanSearch,
  CheckCircle2,
  Plus,
  AlertCircle,
  Loader2,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  CustomDropdown,
  type DropdownOption,
} from "@/components/ui/CustomDropdown";
import type { AtsCheckResult } from "../utils/atsScorer";
import type { TargetJobRef } from "../types";

interface Props {
  result: AtsCheckResult;
  jobs: TargetJobRef[];
  selectedJobId: number | null;
  onSelectJob: (jobId: number | null) => void;
  onAddMissingSkill: (skill: string) => void;
  isScanning: boolean;
  onRunScan: () => void;
}

export const AtsScorePanel: React.FC<Props> = ({
  result,
  jobs,
  selectedJobId,
  onSelectJob,
  onAddMissingSkill,
  isScanning,
  onRunScan,
}) => {
  const jobOptions: DropdownOption[] = useMemo(
    () => [
      {
        value: "",
        label: "General ATS Quality Check",
        sublabel: "Evaluate structure, impact & readability",
      },
      ...jobs.map((job) => ({
        value: String(job.id),
        label: job.title,
        sublabel: job.companyName,
        badge: `${job.skills.length} skills`,
      })),
    ],
    [jobs],
  );

  const scoreColor =
    result.overallScore >= 80
      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
      : result.overallScore >= 55
        ? "text-amber-700 bg-amber-50 border-amber-200"
        : "text-rose-700 bg-rose-50 border-rose-200";

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-4 shadow-2xs">
      {/* Header + Scan CTA */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${scoreColor}`}
          >
            <span className="text-base font-extrabold leading-none">
              {result.overallScore}
            </span>
            <span className="text-[9px] font-bold uppercase opacity-80">
              ATS
            </span>
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900">
              ATS Readiness · {result.grade}
            </h3>
            <p className="text-[11px] text-slate-500">
              {result.wordCount} words
              {result.targetJobTitle ? ` · Tailored` : " · General check"}
            </p>
          </div>
        </div>

        <Button
          size="sm"
          onClick={onRunScan}
          disabled={isScanning}
          className="h-8 rounded-xl px-3 text-xs font-semibold cursor-pointer shrink-0"
        >
          {isScanning ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              Scanning...
            </>
          ) : (
            <>
              <ScanSearch className="w-3.5 h-3.5 mr-1.5" />
              Run ATS Scan
            </>
          )}
        </Button>
      </div>

      {/* Target HireSphere Job Dropdown (CustomDropdown) */}
      <div className="space-y-1.5">
        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
          <Briefcase className="w-3.5 h-3.5 text-primary-600" />
          Target a HireSphere Job (optional)
        </label>
        <CustomDropdown
          value={selectedJobId ? String(selectedJobId) : ""}
          onChange={(val) => onSelectJob(val ? Number(val) : null)}
          options={jobOptions}
          size="sm"
          buttonClassName="w-full h-10 px-3"
        />
      </div>

      {/* Job Keyword Match Chips */}
      {result.targetJobTitle &&
        (result.matchedKeywords.length > 0 ||
          result.missingKeywords.length > 0) && (
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-800">
                Job Keyword Match
              </span>
              <span className="font-semibold text-primary-700">
                {result.matchedKeywords.length}/
                {result.matchedKeywords.length + result.missingKeywords.length}{" "}
                covered
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {result.matchedKeywords.map((kw) => (
                <span
                  key={`m-${kw}`}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
                >
                  <CheckCircle2 className="w-3 h-3" /> {kw}
                </span>
              ))}
              {result.missingKeywords.map((kw) => (
                <button
                  key={`g-${kw}`}
                  type="button"
                  onClick={() => onAddMissingSkill(kw)}
                  className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-[10px] font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                  title="Click to add skill to your resume"
                >
                  <Plus className="w-3 h-3" /> {kw}
                </button>
              ))}
            </div>
          </div>
        )}

      {/* 5 Pillar Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {result.pillars.map((p) => {
          const pct = Math.round((p.score / p.max) * 100);
          return (
            <div key={p.label} className="space-y-1">
              <div className="flex justify-between text-[10px] font-semibold text-slate-600">
                <span>{p.label}</span>
                <span>
                  {p.score}/{p.max}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    pct >= 80
                      ? "bg-emerald-500"
                      : pct >= 50
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Actionable Fixes */}
      {result.fixes.length > 0 && (
        <div className="space-y-1.5 pt-1 border-t border-slate-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Quick Wins to Boost Score
          </p>
          <ul className="space-y-1.5">
            {result.fixes.map((fix, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-[11px] text-slate-600 leading-relaxed"
              >
                <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>{fix}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
