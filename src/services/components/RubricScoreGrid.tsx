import React from "react";
import { Star } from "lucide-react";

export interface RubricScores {
  codeQualityScore: number;
  architectureScore: number;
  correctnessScore: number;
  documentationScore: number;
}

interface Props {
  scores: RubricScores;
  editable?: boolean;
  onChange?: (next: RubricScores) => void;
}

const AXES: { key: keyof RubricScores; label: string }[] = [
  { key: "codeQualityScore", label: "Code Quality" },
  { key: "architectureScore", label: "Architecture" },
  { key: "correctnessScore", label: "Correctness" },
  { key: "documentationScore", label: "Documentation" },
];

export const RubricScoreGrid: React.FC<Props> = ({
  scores,
  editable = false,
  onChange,
}) => {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {AXES.map(({ key, label }) => {
        const val = scores[key];
        return (
          <div
            key={key}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2"
          >
            <span className="text-xs font-semibold text-slate-700">
              {label}
            </span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={!editable}
                  onClick={() => onChange?.({ ...scores, [key]: n })}
                  className={editable ? "cursor-pointer p-0.5" : "p-0.5"}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      n <= val
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
