import React, { useMemo, useState } from "react";
import { Video, Sparkles, Loader2, History, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  CustomDropdown,
  type DropdownOption,
} from "@/components/ui/CustomDropdown";
import type { TargetJobRef } from "@/features/resume-builder/types";
import type {
  MockInterviewSessionDTO,
  StartMockInterviewPayload,
} from "@/types/mockInterview";

interface Props {
  jobs: TargetJobRef[];
  history: MockInterviewSessionDTO[];
  isStarting: boolean;
  onStart: (payload: StartMockInterviewPayload) => void;
  onOpenSession: (session: MockInterviewSessionDTO) => void;
}

const DIFFICULTIES: Array<"EASY" | "MEDIUM" | "HARD"> = [
  "EASY",
  "MEDIUM",
  "HARD",
];

export const MockInterviewSetupCard: React.FC<Props> = ({
  jobs,
  history,
  isStarting,
  onStart,
  onOpenSession,
}) => {
  const [selectedJobId, setSelectedJobId] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [difficulty, setDifficulty] = useState<"EASY" | "MEDIUM" | "HARD">(
    "MEDIUM",
  );

  const jobOptions: DropdownOption[] = useMemo(
    () => [
      {
        value: "",
        label: "Custom Role (Type below)",
        sublabel: "Practice for any role title",
      },
      ...jobs.map((j) => ({
        value: String(j.id),
        label: j.title,
        sublabel: j.companyName,
        badge: `${j.skills.length} skills`,
      })),
    ],
    [jobs],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({
      jobId: selectedJobId ? Number(selectedJobId) : null,
      customRole: selectedJobId
        ? undefined
        : customRole.trim() || "Software Engineer",
      difficulty,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Start New Session */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 space-y-5 shadow-2xs"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-primary-600 text-white flex items-center justify-center">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">
              AI Mock Interview Room
            </h1>
            <p className="text-xs text-slate-500">
              5 tailored questions · Optional camera & local video replay ·
              Voice-to-text · Instant AI scorecard
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Practice for a HireSphere Job (or pick Custom Role)
          </label>
          <CustomDropdown
            value={selectedJobId}
            onChange={setSelectedJobId}
            options={jobOptions}
            size="sm"
            buttonClassName="w-full h-10 px-3"
          />
        </div>

        {!selectedJobId && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Custom Target Role
            </label>
            <input
              type="text"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              placeholder="e.g. Java Backend Developer, Frontend Intern, DevOps Engineer"
              className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Difficulty Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={`h-9 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  difficulty === d
                    ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <Button
          type="submit"
          size="md"
          disabled={isStarting}
          className="w-full h-11 rounded-xl text-xs font-bold cursor-pointer"
        >
          {isStarting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Preparing 5 Tailored Questions...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Enter Mock Interview Room
            </>
          )}
        </Button>
      </form>

      {/* Past Sessions History */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-primary-600" />
          <h2 className="text-sm font-bold text-slate-900">Recent Sessions</h2>
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-slate-400 py-8 text-center">
            No mock interviews completed yet. Start your first session to build
            interview confidence!
          </p>
        ) : (
          <div className="space-y-2.5">
            {history.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onOpenSession(s)}
                className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-slate-100/70 px-3.5 py-3 text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {s.roleTitle}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {s.difficulty} ·{" "}
                    {new Date(s.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {s.overallScore !== null ? (
                    <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-extrabold text-emerald-700">
                      {s.overallScore}/100
                    </span>
                  ) : (
                    <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                      Resume
                    </span>
                  )}
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
