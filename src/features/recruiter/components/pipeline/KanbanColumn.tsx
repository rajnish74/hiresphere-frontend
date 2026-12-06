import React from "react";
import { KanbanCandidateCard } from "./KanbanCandidateCard";
import type {
  ApplicationStatus,
  RecruiterApplicationSummary,
} from "../../types";

interface KanbanColumnProps {
  status: ApplicationStatus;
  title: string;
  badgeColor: string;
  applications: RecruiterApplicationSummary[];
  onSelectCandidate: (id: number) => void;
  onMoveStage: (application: RecruiterApplicationSummary) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  title,
  badgeColor,
  applications,
  onSelectCandidate,
  onMoveStage,
}) => {
  return (
    <div className="w-[300px] shrink-0 flex flex-col h-full bg-slate-100/70 rounded-2xl p-3 border border-slate-200/80">
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 px-1 border-b border-slate-200/60 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${badgeColor}`} />
          <h3 className="text-xs font-bold text-slate-900 tracking-tight">
            {title}
          </h3>
        </div>

        <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 shadow-2xs">
          {applications.length}
        </span>
      </div>

      {/* Cards List */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 pb-4 min-h-[300px]">
        {applications.length > 0 ? (
          applications.map((app) => (
            <KanbanCandidateCard
              key={app.id}
              application={app}
              onSelect={onSelectCandidate}
              onMoveStage={onMoveStage}
            />
          ))
        ) : (
          <div className="h-32 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center p-4 text-center">
            <span className="text-xs text-slate-400 font-medium">
              No candidates in this stage
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
