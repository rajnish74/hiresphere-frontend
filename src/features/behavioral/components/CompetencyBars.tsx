import React from "react";
import type { BehavioralAssessmentDto } from "@/services/behavioralService";

interface Props {
  data: BehavioralAssessmentDto;
}

export const CompetencyBars: React.FC<Props> = ({ data }) => {
  const axes = [
    { label: "Ownership & Accountability", score: data.ownershipScore ?? 0 },
    { label: "Collaboration & Conflict", score: data.collaborationScore ?? 0 },
    { label: "Adaptability & Ambiguity", score: data.adaptabilityScore ?? 0 },
    { label: "Communication & Empathy", score: data.communicationScore ?? 0 },
    { label: "Execution & Bias for Action", score: data.executionScore ?? 0 },
  ];

  return (
    <div className="space-y-2">
      {axes.map((axis) => (
        <div key={axis.label} className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-700">{axis.label}</span>
            <span className="font-bold text-slate-900">{axis.score}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                axis.score >= 80
                  ? "bg-emerald-500"
                  : axis.score >= 65
                    ? "bg-indigo-500"
                    : "bg-amber-500"
              }`}
              style={{ width: `${Math.min(100, Math.max(0, axis.score))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
