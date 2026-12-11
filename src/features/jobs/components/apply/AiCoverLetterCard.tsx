import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import {
  applicationAiService,
  type CoverLetterTone,
  type TailoredApplicationResult,
} from "@/services/applicationAiService";
import { getErrorMessage } from "@/lib/errors";
import { AiTailorResultsPanel } from "./AiTailorResultsPanel";

interface Props {
  jobId: number;
  onUseCoverLetter: (text: string) => void;
}

const TONES: { value: CoverLetterTone; label: string }[] = [
  { value: "PROFESSIONAL", label: "Professional" },
  { value: "CONCISE", label: "Concise" },
  { value: "ENTHUSIASTIC", label: "Enthusiastic" },
];

export const AiCoverLetterCard: React.FC<Props> = ({
  jobId,
  onUseCoverLetter,
}) => {
  const [tone, setTone] = useState<CoverLetterTone>("PROFESSIONAL");
  const [result, setResult] = useState<TailoredApplicationResult | null>(null);

  const tailor = useMutation({
    mutationFn: () => applicationAiService.tailorForJob(jobId, tone),
    onSuccess: (data) => {
      setResult(data);
      toast.success("Cover letter & resume tips ready!");
    },
    onError: (err) =>
      toast.error("Could not generate tailored kit", {
        description: getErrorMessage(err, "Try again in a moment."),
      }),
  });

  return (
    <div className="space-y-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            AI Cover Letter & Resume Tailoring
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Generate a job-specific cover letter and ATS keyword tips from your
            profile & resume.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
            {TONES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTone(t.value)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  tone === t.value
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() => tailor.mutate()}
            disabled={tailor.isPending}
            className="h-8 cursor-pointer rounded-xl text-xs font-semibold"
          >
            {tailor.isPending ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Wand2 className="mr-1.5 h-3.5 w-3.5" />
            )}
            {tailor.isPending
              ? "Tailoring..."
              : result
                ? "Regenerate"
                : "Generate"}
          </Button>
        </div>
      </div>

      {result && (
        <AiTailorResultsPanel
          result={result}
          onUseCoverLetter={onUseCoverLetter}
        />
      )}
    </div>
  );
};
