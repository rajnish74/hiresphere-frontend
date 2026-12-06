import React, { useState } from "react";
import { Calendar, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  useRecruiterInterviews,
  useProposeInterview,
  useCancelInterview,
} from "@/features/interviews/hooks/useInterviewSchedule";
import { ProposeInterviewForm } from "@/features/interviews/components/ProposeInterviewForm";
import { RecruiterInterviewCard } from "@/features/interviews/components/RecruiterInterviewCard";
import type { ProposeInterviewPayload } from "@/types/interviewSchedule";

interface Props {
  applicationId: number;
  applicationStatus: string;
}

const CLOSED_STATUSES = new Set(["REJECTED", "WITHDRAWN", "HIRED"]);

export const RecruiterInterviewSchedulerPanel: React.FC<Props> = ({
  applicationId,
  applicationStatus,
}) => {
  const { data: interviews = [], isLoading } =
    useRecruiterInterviews(applicationId);
  const proposeMutation = useProposeInterview(applicationId);
  const cancelMutation = useCancelInterview(applicationId);
  const [showForm, setShowForm] = useState(false);

  const isClosed = CLOSED_STATUSES.has(applicationStatus);

  const handlePropose = (payload: ProposeInterviewPayload) => {
    proposeMutation.mutate(payload, {
      onSuccess: () => setShowForm(false),
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10 text-xs text-slate-400 gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-primary-600" />
        Loading interview schedule...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-slate-900">
            Interview Schedule
          </h4>
          <p className="text-[11px] text-slate-500">
            Propose 1–5 time slots; candidate picks one and both get a .ics
            invite.
          </p>
        </div>
        {!isClosed && (
          <Button
            size="sm"
            variant={showForm ? "outline" : "primary"}
            onClick={() => setShowForm((v) => !v)}
            className="h-8 rounded-lg px-3 text-xs cursor-pointer shrink-0"
          >
            {showForm ? (
              "Close"
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 mr-1" />
                Propose Slots
              </>
            )}
          </Button>
        )}
      </div>

      {showForm && (
        <ProposeInterviewForm
          isSubmitting={proposeMutation.isPending}
          onSubmit={handlePropose}
        />
      )}

      {interviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center space-y-2">
          <Calendar className="w-6 h-6 mx-auto text-slate-300" />
          <p className="text-xs font-semibold text-slate-700">
            No interviews scheduled yet
          </p>
          <p className="text-[11px] text-slate-500">
            Click &ldquo;Propose Slots&rdquo; above to share available times
            with this candidate.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {interviews.map((iv) => (
            <RecruiterInterviewCard
              key={iv.id}
              interview={iv}
              isCancelling={cancelMutation.isPending}
              onCancel={(id) => cancelMutation.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
