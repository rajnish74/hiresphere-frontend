import React, { useState } from "react";
import {
  Sparkles,
  Copy,
  Check,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useRecruiterInterviewKit } from "@/features/ai/hooks/useInterviewAi";
import { formatDegradedReason } from "@/features/ai/utils/matchFormat";
import type { InterviewKitResponse } from "@/types/interviewAi";

interface Props {
  applicationId: number;
}

const CATEGORY_STYLE: Record<string, { label: string; className: string }> = {
  CORE_SKILL: {
    label: "Core Skill",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  },
  GAP_PROBE: {
    label: "Gap Probe",
    className: "bg-amber-50 text-amber-700 border-amber-200/70",
  },
  SYSTEM_DESIGN: {
    label: "System Design",
    className: "bg-primary-50 text-primary-700 border-primary-200/70",
  },
};

const DIFFICULTY_STYLE: Record<string, string> = {
  EASY: "text-emerald-600 bg-emerald-50/70",
  MEDIUM: "text-amber-700 bg-amber-50/70",
  HARD: "text-rose-700 bg-rose-50/70",
};

function formatKitAsPlainText(kit: InterviewKitResponse): string {
  const lines = [
    `Interview Kit — ${kit.jobTitle}`,
    `Strategy: ${kit.focusSummary}`,
    "",
  ];
  kit.questions.forEach((q, idx) => {
    lines.push(`${idx + 1}. [${q.skill} · ${q.difficulty}] ${q.question}`);
    lines.push(`   Look for: ${q.whatToLookFor}`);
  });
  return lines.join("\n");
}

export const RecruiterInterviewKitPanel: React.FC<Props> = ({
  applicationId,
}) => {
  const mutation = useRecruiterInterviewKit();
  const [kit, setKit] = useState<InterviewKitResponse | null>(null);
  const [openRubrics, setOpenRubrics] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    mutation.mutate(applicationId, {
      onSuccess: (data) => {
        setKit(data);
        setOpenRubrics({ 0: true });
      },
    });
  };

  const handleCopy = async () => {
    if (!kit) return;
    await navigator.clipboard.writeText(formatKitAsPlainText(kit));
    setCopied(true);
    toast.success("Interview kit copied to clipboard");
    setTimeout(() => setCopied(false), 1800);
  };

  const toggleRubric = (index: number) => {
    setOpenRubrics((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  if (!kit) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6 text-center space-y-4">
        <div className="mx-auto w-11 h-11 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="space-y-1.5 max-w-sm mx-auto">
          <h4 className="text-sm font-bold text-slate-900">
            AI Technical Interview Kit
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Generate 5 tailored interview questions and evaluation rubrics based
            on this candidate&apos;s skill match and gaps. No personal contact
            data or resume text is sent to AI.
          </p>
        </div>
        <Button
          size="sm"
          onClick={handleGenerate}
          disabled={mutation.isPending}
          className="cursor-pointer rounded-xl px-4"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              Building Interview Kit...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              Generate Interview Kit
            </>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header + Actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary-700">
            <Sparkles className="w-3 h-3" />
            {kit.source === "AI" ? "Gemini AI Kit" : "Standard Template"}
          </span>
          {kit.cached && (
            <span className="text-[11px] font-medium text-slate-400">
              Cached
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopy}
            className="h-8 rounded-lg px-2.5 text-xs cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 mr-1" />
                Copy
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleGenerate}
            disabled={mutation.isPending}
            className="h-8 rounded-lg px-2.5 text-xs cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${mutation.isPending ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
      </div>

      {kit.degradedReason && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-800">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{formatDegradedReason(kit.degradedReason)}</span>
        </div>
      )}

      {/* Strategy Summary + Skill Overlap */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
        <p className="text-xs leading-relaxed text-slate-700 font-medium">
          {kit.focusSummary}
        </p>
        {(kit.matchedSkills.length > 0 || kit.missingSkills.length > 0) && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {kit.matchedSkills.map((skill) => (
              <span
                key={`m-${skill}`}
                className="rounded-md bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
              >
                ✓ {skill}
              </span>
            ))}
            {kit.missingSkills.map((skill) => (
              <span
                key={`g-${skill}`}
                className="rounded-md bg-amber-50 border border-amber-200/70 px-2 py-0.5 text-[11px] font-medium text-amber-700"
              >
                Gap: {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 5 Structured Questions */}
      <div className="space-y-3">
        {kit.questions.map((q, idx) => {
          const cat = CATEGORY_STYLE[q.category] ?? {
            label: q.category,
            className: "bg-slate-100 text-slate-600 border-slate-200",
          };
          const diffClass =
            DIFFICULTY_STYLE[q.difficulty] ?? "text-slate-600 bg-slate-100";
          const isOpen = !!openRubrics[idx];

          return (
            <div
              key={`${q.skill}-${idx}`}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-2.5 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-slate-400">
                    Q{idx + 1}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${cat.className}`}
                  >
                    {cat.label}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                    {q.skill}
                  </span>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${diffClass}`}
                >
                  {q.difficulty}
                </span>
              </div>

              <p className="text-xs font-semibold text-slate-900 leading-relaxed">
                {q.question}
              </p>

              <button
                type="button"
                onClick={() => toggleRubric(idx)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
              >
                {isOpen ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    Hide evaluation rubric
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    What to look for
                  </>
                )}
              </button>

              {isOpen && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800">
                    Strong answer:{" "}
                  </span>
                  {q.whatToLookFor}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
