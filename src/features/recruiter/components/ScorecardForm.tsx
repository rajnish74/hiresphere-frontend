import React, { useState } from "react";
import { Loader2, Star, X } from "lucide-react";
import type {
  HireRecommendation,
  SaveScorecardPayload,
  ScorecardItem,
} from "@/services/scorecardService";

const ROUND_PRESETS = [
  "Technical Round 1",
  "DSA & Coding",
  "System Design",
  "Hiring Manager",
  "HR / Culture Fit",
];

const RECOMMENDATIONS: {
  value: HireRecommendation;
  label: string;
  activeClass: string;
}[] = [
  {
    value: "STRONG_HIRE",
    label: "Strong Hire",
    activeClass: "border-emerald-600 bg-emerald-50 text-emerald-700",
  },
  {
    value: "HIRE",
    label: "Hire",
    activeClass: "border-primary-600 bg-primary-50 text-primary-700",
  },
  {
    value: "LEAN_NO",
    label: "Lean No",
    activeClass: "border-amber-500 bg-amber-50 text-amber-700",
  },
  {
    value: "NO_HIRE",
    label: "No Hire",
    activeClass: "border-red-500 bg-red-50 text-red-700",
  },
];

interface ScorecardFormProps {
  initial?: ScorecardItem | null;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (payload: SaveScorecardPayload) => void;
}

const StarRow: React.FC<{
  label: string;
  value: number;
  onChange: (n: number) => void;
}> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between gap-3 py-1.5">
    <span className="text-xs font-semibold text-slate-700">{label}</span>
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="cursor-pointer rounded-md p-0.5 transition-transform hover:scale-110"
          aria-label={`${label} ${n} out of 5`}
        >
          <Star
            className={`h-4 w-4 ${
              n <= value
                ? "fill-amber-400 text-amber-400"
                : "text-slate-300 hover:text-amber-300"
            }`}
          />
        </button>
      ))}
      <span className="ml-1.5 w-6 text-right text-xs font-bold text-slate-700">
        {value}/5
      </span>
    </div>
  </div>
);

export const ScorecardForm: React.FC<ScorecardFormProps> = ({
  initial,
  isSaving,
  onCancel,
  onSubmit,
}) => {
  const [roundName, setRoundName] = useState(
    initial?.roundName ?? "Technical Round 1",
  );
  const [technicalRating, setTechnicalRating] = useState(
    initial?.technicalRating ?? 4,
  );
  const [problemSolvingRating, setProblemSolvingRating] = useState(
    initial?.problemSolvingRating ?? 4,
  );
  const [communicationRating, setCommunicationRating] = useState(
    initial?.communicationRating ?? 4,
  );
  const [cultureFitRating, setCultureFitRating] = useState(
    initial?.cultureFitRating ?? 4,
  );
  const [recommendation, setRecommendation] = useState<HireRecommendation>(
    initial?.recommendation ?? "HIRE",
  );
  const [strengths, setStrengths] = useState(initial?.strengths ?? "");
  const [concerns, setConcerns] = useState(initial?.concerns ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");

  const liveAvg = (
    (technicalRating +
      problemSolvingRating +
      communicationRating +
      cultureFitRating) /
    4
  ).toFixed(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roundName.trim()) return;
    onSubmit({
      roundName: roundName.trim(),
      technicalRating,
      problemSolvingRating,
      communicationRating,
      cultureFitRating,
      recommendation,
      strengths: strengths.trim() || undefined,
      concerns: concerns.trim() || undefined,
      summary: summary.trim() || undefined,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
    >
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            {initial ? "Edit Interview Scorecard" : "New Interview Scorecard"}
          </h4>
          <p className="text-xs text-slate-500">
            Live score:{" "}
            <span className="font-bold text-slate-800">{liveAvg} / 5.0</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700">
          Interview Round
        </label>
        <input
          type="text"
          value={roundName}
          onChange={(e) => setRoundName(e.target.value)}
          maxLength={80}
          required
          placeholder="e.g. Technical Round 1"
          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none focus:border-primary-500"
        />
        <div className="flex flex-wrap gap-1.5">
          {ROUND_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setRoundName(preset)}
              className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                roundName === preset
                  ? "border-primary-500 bg-primary-50 text-primary-700"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-1">
        <StarRow
          label="Technical Depth"
          value={technicalRating}
          onChange={setTechnicalRating}
        />
        <StarRow
          label="Problem Solving"
          value={problemSolvingRating}
          onChange={setProblemSolvingRating}
        />
        <StarRow
          label="Communication"
          value={communicationRating}
          onChange={setCommunicationRating}
        />
        <StarRow
          label="Role & Culture Fit"
          value={cultureFitRating}
          onChange={setCultureFitRating}
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-700">
          Hiring Recommendation
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {RECOMMENDATIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRecommendation(opt.value)}
              className={`cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-bold transition-all ${
                recommendation === opt.value
                  ? opt.activeClass
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">
            Key Strengths
          </label>
          <textarea
            rows={2}
            value={strengths}
            onChange={(e) => setStrengths(e.target.value)}
            placeholder="Strong Spring Boot fundamentals, clear architecture..."
            className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 outline-none focus:border-primary-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">
            Concerns / Gaps
          </label>
          <textarea
            rows={2}
            value={concerns}
            onChange={(e) => setConcerns(e.target.value)}
            placeholder="Needs deeper SQL indexing practice..."
            className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 outline-none focus:border-primary-500"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-semibold text-slate-700">
          Overall Summary (Optional)
        </label>
        <textarea
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Final takeaway for the hiring committee..."
          className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 outline-none focus:border-primary-500"
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving || !roundName.trim()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
        >
          {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {initial ? "Update Scorecard" : "Save Scorecard"}
        </button>
      </div>
    </form>
  );
};
