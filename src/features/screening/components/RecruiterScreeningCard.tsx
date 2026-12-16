import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ClipboardCheck,
  Send,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { screeningService } from "@/services/screeningService";
import { getErrorMessage } from "@/lib/errors";
import { RecruiterIntegrityReportCard } from "./RecruiterIntegrityReportCard";

interface Props {
  applicationId: number;
  applicationStatus?: string;
}

export const RecruiterScreeningCard: React.FC<Props> = ({
  applicationId,
  applicationStatus,
}) => {
  const queryClient = useQueryClient();

  const { data: assignment, isLoading } = useQuery({
    queryKey: ["recruiter", "screening", applicationId],
    queryFn: () => screeningService.getForRecruiter(applicationId),
  });

  const canAssignOa = ["APPLIED", "SHORTLISTED"].includes(
    (applicationStatus ?? "").toUpperCase(),
  );

  const assignMutation = useMutation({
    mutationFn: () => screeningService.assignToApplication(applicationId),
    onSuccess: () => {
      toast.success("Round 1 Screening Test sent to candidate!");
      queryClient.invalidateQueries({
        queryKey: ["recruiter", "screening", applicationId],
      });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not assign screening test."));
    },
  });

  if (isLoading) return null;
  if (!assignment && !canAssignOa) return null;

  return (
    <div className="mb-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <ClipboardCheck className="w-4 h-4 text-primary-600" />
          Round 1 Screening OA
        </span>

        {!assignment && canAssignOa && (
          <Button
            size="sm"
            onClick={() => assignMutation.mutate()}
            disabled={assignMutation.isPending}
            className="h-7 rounded-lg px-2.5 text-[11px] font-semibold cursor-pointer"
          >
            {assignMutation.isPending ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <>
                <Send className="w-3 h-3 mr-1" /> Send OA
              </>
            )}
          </Button>
        )}
      </div>

      {!assignment ? (
        <p className="text-[11px] text-slate-500">
          Assign this job&apos;s Round 1 screening test to evaluate the
          candidate automatically.
        </p>
      ) : assignment.status === "ASSIGNED" ? (
        <p className="text-[11px] font-medium text-amber-700">
          Assigned ({assignment.testTitle}) · Waiting for candidate submission.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${
                assignment.passed
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}
            >
              {assignment.passed ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <XCircle className="w-3.5 h-3.5" />
              )}
              {assignment.passed ? "OA Passed" : "OA Failed"} ·{" "}
              {assignment.scorePct}% ({assignment.correctCount}/
              {assignment.totalQuestions})
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold ${
                assignment.tabSwitchCount > 0
                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                  : "bg-white text-slate-500 border border-slate-200"
              }`}
            >
              {assignment.tabSwitchCount > 0 && (
                <AlertTriangle className="w-3 h-3 text-amber-600" />
              )}
              {assignment.tabSwitchCount} tab switch
              {assignment.tabSwitchCount === 1 ? "" : "es"}
            </span>
          </div>

          <RecruiterIntegrityReportCard
            assignmentId={assignment.assignmentId}
          />
        </>
      )}
    </div>
  );
};
