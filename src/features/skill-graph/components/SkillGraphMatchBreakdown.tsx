import React from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  GitBranch,
  Sparkles,
  XCircle,
} from "lucide-react";
import type {
  GraphSkillMatchResponse,
  SkillMatchItemDto,
} from "@/services/skillGraphService";

interface Props {
  data: GraphSkillMatchResponse;
}

const BADGE_STYLES: Record<SkillMatchItemDto["matchType"], string> = {
  EXACT: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ALIAS: "bg-teal-50 text-teal-700 border-teal-200",
  INFERRED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  MISSING: "bg-rose-50 text-rose-700 border-rose-200",
};

export const SkillGraphMatchBreakdown: React.FC<Props> = ({ data }) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="text-xs font-medium text-slate-500">
            Naive Keyword Match
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-700">
            {data.naiveScore}%
          </p>
          <p className="text-[11px] text-slate-400">Exact string match only</p>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5">
          <p className="text-xs font-medium text-indigo-700">
            Skill Graph Score
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-indigo-900">
              {data.graphScore}%
            </span>
            {data.scoreLift > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                <ArrowUpRight className="h-3 w-3" />+{data.scoreLift}% lift
              </span>
            )}
          </div>
          <p className="text-[11px] text-indigo-600/80">
            Aliases + transferable ontology
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <p className="text-xs font-medium text-slate-500">
            Coverage Breakdown
          </p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="text-emerald-700">{data.exactCount} Direct</span>
            <span className="text-slate-300">·</span>
            <span className="text-indigo-700">
              {data.inferredCount} Inferred
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-rose-600">{data.missingCount} Gaps</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {data.items.map((item) => (
          <div
            key={item.requiredSkill}
            className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-2.5">
              {item.matchType === "MISSING" ? (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              ) : item.matchType === "INFERRED" ? (
                <GitBranch className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {item.requiredSkill}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${BADGE_STYLES[item.matchType]}`}
                  >
                    {item.matchType} · {item.credit}%
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">
                  {item.explanation}
                </p>
                {item.bridgeHint && (
                  <p className="mt-0.5 text-[11px] font-medium text-amber-700">
                    Bridge tip: {item.bridgeHint}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {data.recommendedNextSkills.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            Highest-Leverage Skills to Bridge Gaps
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {data.recommendedNextSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-amber-900"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
