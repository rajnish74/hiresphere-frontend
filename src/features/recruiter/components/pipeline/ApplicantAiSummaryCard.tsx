import React, { useState } from "react";
import {
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  recruiterAiService,
  type ApplicantSummaryResponse,
} from "@/services/recruiterAiService";
import { getErrorMessage } from "@/lib/errors";

interface ApplicantAiSummaryCardProps {
  applicationId: number;
}

export const ApplicantAiSummaryCard: React.FC<ApplicantAiSummaryCardProps> = ({
  applicationId,
}) => {
  const [summary, setSummary] = useState<ApplicantSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const data = await recruiterAiService.summariseApplicant(applicationId);
      setSummary(data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to generate applicant summary"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50/50 via-white to-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary-600" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            AI Applicant Summary
          </h4>
        </div>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => void handleGenerate()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-primary-700 disabled:opacity-60"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {summary ? "Refresh Summary" : "Summarize Profile"}
        </button>
      </div>

      {!summary ? (
        <p className="text-xs text-slate-500">
          Generate a neutral, fact-based summary of this applicant&apos;s
          skills, gaps, and cover letter.
        </p>
      ) : (
        <div className="space-y-3 text-xs">
          <p className="leading-relaxed text-slate-700">{summary.overview}</p>

          {summary.matches.length > 0 && (
            <div className="space-y-1">
              <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Matching Signals
              </p>
              <ul className="list-disc space-y-0.5 pl-4 text-slate-600">
                {summary.matches.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {summary.gaps.length > 0 && (
            <div className="space-y-1">
              <p className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                <AlertCircle className="h-3.5 w-3.5" /> Gaps / To Clarify
              </p>
              <ul className="list-disc space-y-0.5 pl-4 text-slate-600">
                {summary.gaps.map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            </div>
          )}

          {summary.coverLetter.length > 0 && (
            <div className="space-y-1 rounded-xl border border-slate-100 bg-slate-50 p-2.5">
              <p className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
                <FileText className="h-3.5 w-3.5" /> Cover Letter Takeaways
              </p>
              <ul className="list-disc space-y-0.5 pl-4 text-slate-600">
                {summary.coverLetter.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[10px] text-slate-400">
            Source: {summary.source} {summary.cached ? "· Cached" : ""}{" "}
            {summary.reason ? `· ${summary.reason}` : ""}
          </p>
        </div>
      )}
    </div>
  );
};
