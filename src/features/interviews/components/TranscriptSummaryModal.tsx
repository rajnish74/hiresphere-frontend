import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileEdit, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { transcriptSummaryService } from "@/services/transcriptSummaryService";
import { TranscriptInputPanel } from "./TranscriptInputPanel";
import { TranscriptScorecardView } from "./TranscriptScorecardView";

interface TranscriptSummaryModalProps {
  interviewId: number;
  candidateName: string;
  roundTitle: string;
  jobTitle: string;
  onClose: () => void;
}

export const TranscriptSummaryModal: React.FC<TranscriptSummaryModalProps> = ({
  interviewId,
  candidateName,
  roundTitle,
  jobTitle,
  onClose,
}) => {
  const queryClient = useQueryClient();
  const [transcript, setTranscript] = useState("");
  const [editing, setEditing] = useState(false);

  const { data: summary, isLoading } = useQuery({
    queryKey: ["interview-transcript-summary", interviewId],
    queryFn: () => transcriptSummaryService.getSummary(interviewId),
  });

  useEffect(() => {
    if (summary?.rawTranscript) {
      setTranscript(summary.rawTranscript);
    }
  }, [summary]);

  const generateMutation = useMutation({
    mutationFn: (text: string) =>
      transcriptSummaryService.generateSummary(interviewId, text),
    onSuccess: (saved) => {
      queryClient.setQueryData(
        ["interview-transcript-summary", interviewId],
        saved,
      );
      setEditing(false);
      toast.success("AI interview debrief saved!");
    },
    onError: () => {
      toast.error(
        "Could not generate debrief. Check transcript length or rate limit.",
      );
    },
  });

  const showScorecard = Boolean(summary) && !editing;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-100">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              <h3 className="text-sm font-extrabold text-slate-900 truncate">
                AI Interview Debrief — {candidateName}
              </h3>
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {roundTitle} · {jobTitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {summary && (
              <button
                type="button"
                onClick={() => setEditing((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <FileEdit className="w-3.5 h-3.5" />
                {editing ? "View Scorecard" : "Edit Transcript"}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
              Loading saved debrief...
            </div>
          ) : showScorecard && summary ? (
            <TranscriptScorecardView summary={summary} />
          ) : (
            <TranscriptInputPanel
              transcript={transcript}
              onChange={setTranscript}
              onSubmit={() => generateMutation.mutate(transcript)}
              isSubmitting={generateMutation.isPending}
              hasExisting={Boolean(summary)}
            />
          )}
        </div>
      </div>
    </div>
  );
};
