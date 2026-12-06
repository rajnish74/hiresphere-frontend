import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Award,
  CheckCircle2,
  Compass,
  Loader2,
  MessageSquareText,
  Sparkles,
  Target,
} from "lucide-react";
import { apiClient } from "@/services/apiClient";

interface RejectionInsights {
  applicationId: number;
  jobTitle: string;
  companyName: string;
  recruiterNote: string | null;
  matchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  nextSteps: string[];
}

interface CandidateRejectionFeedbackCardProps {
  applicationId: number;
  status: string;
}

export const CandidateRejectionFeedbackCard: React.FC<
  CandidateRejectionFeedbackCardProps
> = ({ applicationId, status }) => {
  const isRejected = status.toUpperCase() === "REJECTED";

  const { data, isLoading } = useQuery({
    queryKey: ["candidate", "rejection-insights", applicationId],
    queryFn: async () => {
      const res = await apiClient.get(
        `/candidate/applications/${applicationId}/rejection-insights`,
      );
      return (res.data?.data ?? res.data) as RejectionInsights;
    },
    enabled: isRejected,
    retry: false,
  });

  if (!isRejected) return null;

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-400">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-600" />
        Analyzing skill-gap insights...
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-3.5 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/60 via-white to-slate-50/40 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-900">
              Feedback &amp; Skill-Gap Insights
            </h4>
            <p className="text-[11px] text-slate-500">
              Role skill alignment: <strong>{data.matchPercent}%</strong>
            </p>
          </div>
        </div>
      </div>

      {data.recruiterNote && (
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700">
          <p className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-800">
            <MessageSquareText className="h-3.5 w-3.5 text-primary-600" />{" "}
            Recruiter Note
          </p>
          <p className="leading-relaxed">{data.recruiterNote}</p>
        </div>
      )}

      {(data.matchedSkills.length > 0 || data.missingSkills.length > 0) && (
        <div className="space-y-2.5 rounded-xl border border-slate-100 bg-white p-3">
          {data.matchedSkills.length > 0 && (
            <div className="space-y-1">
              <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Skills You Matched
              </p>
              <div className="flex flex-wrap gap-1.5">
                {data.matchedSkills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {data.missingSkills.length > 0 && (
            <div className="space-y-1">
              <p className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                <Target className="h-3.5 w-3.5" /> Skills to Build for Similar
                Roles
              </p>
              <div className="flex flex-wrap gap-1.5">
                {data.missingSkills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {data.nextSteps.length > 0 && (
        <ul className="list-disc space-y-1 pl-4 text-[11px] text-slate-600">
          {data.nextSteps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        <Link
          to="/mock-interview"
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-primary-700"
        >
          <Sparkles className="h-3.5 w-3.5" /> Practice Mock Interview
        </Link>
        <Link
          to="/assessments"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
        >
          <Award className="h-3.5 w-3.5 text-primary-600" /> Take Skill
          Assessment
        </Link>
      </div>
    </div>
  );
};
