import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Play, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { skillGraphService } from "@/services/skillGraphService";
import { SkillGraphMatchBreakdown } from "./SkillGraphMatchBreakdown";

const PRESETS = [
  {
    label: "Full-Stack Alias & Transfer",
    candidate: "Next.js, Postgres, Docker, Spring Boot, TypeScript",
    required: "React, PostgreSQL, Kubernetes, Java, JavaScript",
  },
  {
    label: "Cloud & Messaging Transfer",
    candidate: "AWS, Kafka, FastAPI, MySQL",
    required: "GCP, RabbitMQ, Python, PostgreSQL, Terraform",
  },
];

function splitCsv(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export const SkillMatchSimulatorPanel: React.FC = () => {
  const { user } = useAuth();
  const [candidateInput, setCandidateInput] = useState(PRESETS[0].candidate);
  const [requiredInput, setRequiredInput] = useState(PRESETS[0].required);

  const mutation = useMutation({
    mutationFn: () =>
      skillGraphService.analyze(
        splitCsv(candidateInput),
        splitCsv(requiredInput),
      ),
    onError: () => {
      toast.error("Please sign in and enter at least one skill on both sides.");
    },
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Naive ATS vs. Skill Graph Simulator
            </h3>
            <p className="text-xs text-slate-500">
              Test how aliases and transferable skills lift real match accuracy.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setCandidateInput(p.candidate);
                  setRequiredInput(p.required);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <Sparkles className="h-3 w-3" /> {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Candidate Skills (comma-separated)
            </label>
            <textarea
              rows={3}
              value={candidateInput}
              onChange={(e) => setCandidateInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">
              Job Required Skills (comma-separated)
            </label>
            <textarea
              rows={3}
              value={requiredInput}
              onChange={(e) => setRequiredInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          {!user && (
            <p className="text-xs text-amber-700">
              Sign in as Candidate or Recruiter to run live simulations.
            </p>
          )}
          <button
            type="button"
            disabled={!user || mutation.isPending}
            onClick={() => mutation.mutate()}
            className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {mutation.isPending ? "Analyzing..." : "Run Graph Match"}
          </button>
        </div>
      </div>

      {mutation.data && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <SkillGraphMatchBreakdown data={mutation.data} />
        </div>
      )}
    </div>
  );
};
