import React from "react";
import { Clock } from "lucide-react";
import type { TimelineEntry } from "../../../types";

interface CandidateTimelineSectionProps {
  timeline?: TimelineEntry[];
}

export const CandidateTimelineSection: React.FC<
  CandidateTimelineSectionProps
> = ({ timeline }) => {
  return (
    <div className="space-y-4">
      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-slate-400" />
        <span>Application History & Audit Trail</span>
      </h4>

      {timeline && Array.isArray(timeline) && timeline.length > 0 ? (
        <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {timeline.map((entry, idx) => (
            <div key={idx} className="relative pl-7 space-y-1">
              <div className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-primary-600 ring-4 ring-primary-50" />
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">
                  {entry.fromStatus
                    ? `${entry.fromStatus} → ${entry.toStatus}`
                    : `Moved to ${entry.toStatus}`}
                </span>
                <span className="text-[10px] text-slate-400">
                  {entry.changedAt
                    ? new Date(entry.changedAt).toLocaleString("en-IN", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : ""}
                </span>
              </div>
              {entry.note && (
                <p className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  "{entry.note}"
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic">
          No previous stage transitions recorded.
        </p>
      )}
    </div>
  );
};
