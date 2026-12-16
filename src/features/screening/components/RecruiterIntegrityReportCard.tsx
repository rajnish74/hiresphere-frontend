import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { proctoringService } from "@/services/proctoringService";

interface Props {
  assignmentId: number;
}

const RISK_BADGE: Record<string, string> = {
  CLEAN: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REVIEW: "bg-amber-50 text-amber-800 border-amber-200",
  HIGH_RISK: "bg-rose-50 text-rose-700 border-rose-200",
};

const SEV_DOT: Record<string, string> = {
  HIGH: "bg-rose-500",
  MEDIUM: "bg-amber-500",
  LOW: "bg-slate-400",
};

export const RecruiterIntegrityReportCard: React.FC<Props> = ({
  assignmentId,
}) => {
  const queryClient = useQueryClient();
  const [showTimeline, setShowTimeline] = useState(false);

  const { data: report, isLoading } = useQuery({
    queryKey: ["recruiter", "proctoring", assignmentId],
    queryFn: () => proctoringService.getIntegrityReport(assignmentId),
    enabled: assignmentId > 0,
  });

  const recomputeMutation = useMutation({
    mutationFn: () => proctoringService.recomputeIntegrityReport(assignmentId),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        ["recruiter", "proctoring", assignmentId],
        updated,
      );
      toast.success("Integrity & plagiarism report refreshed.");
    },
    onError: () => toast.error("Could not refresh integrity report."),
  });

  if (isLoading || !report) return null;

  const badgeStyle =
    RISK_BADGE[report.riskLevel] ??
    "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {report.riskLevel === "CLEAN" ? (
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          ) : (
            <ShieldAlert className="h-4 w-4 text-rose-600" />
          )}
          <span className="text-xs font-bold text-slate-900">
            Integrity Score: {report.integrityScore}/100
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeStyle}`}
          >
            {report.riskLevel.replace("_", " ")}
          </span>
        </div>

        <button
          type="button"
          onClick={() => recomputeMutation.mutate()}
          disabled={recomputeMutation.isPending}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw
            className={`h-3 w-3 ${recomputeMutation.isPending ? "animate-spin" : ""}`}
          />
          Recompute
        </button>
      </div>

      {report.summary && (
        <p className="text-[11px] text-slate-600">{report.summary}</p>
      )}

      <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold text-slate-600">
        <span className="rounded-md bg-slate-100 px-2 py-0.5">
          Tabs: {report.tabSwitchCount}
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5">
          Pastes: {report.pasteBurstCount}
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5">
          Copies: {report.copyAttemptCount}
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5">
          DevTools: {report.devtoolsCount}
        </span>
        <span
          className={`rounded-md px-2 py-0.5 ${
            report.plagiarismFlagged
              ? "bg-rose-100 text-rose-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          Peer Overlap: {report.plagiarismSimilarityPct}%
        </span>
      </div>

      {report.plagiarismFlagged && (
        <div className="flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-[11px] font-medium text-rose-800">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
          <span>
            Plagiarism Alert: {report.plagiarismSimilarityPct}% similarity with
            peer submission #{report.plagiarismMatchedAssignmentId}.
          </span>
        </div>
      )}

      {report.events.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowTimeline((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
          >
            {showTimeline ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            {showTimeline ? "Hide" : "View"} Telemetry Timeline (
            {report.events.length})
          </button>

          {showTimeline && (
            <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto border-t border-slate-100 pt-2">
              {report.events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-start justify-between gap-2 text-[11px]"
                >
                  <div className="flex items-start gap-1.5">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${SEV_DOT[ev.severity] ?? "bg-slate-400"}`}
                    />
                    <div>
                      <span className="font-bold text-slate-800">
                        {ev.eventType.replace("_", " ")}
                      </span>
                      {ev.detail && (
                        <span className="ml-1.5 text-slate-500">
                          {ev.detail}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    {new Date(ev.occurredAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
