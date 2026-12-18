import React from "react";
import { Clock, Download, ChevronRight, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import { mediaService } from "@/services/mediaService";
import { useBlindMode } from "@/features/recruiter/context/BlindModeContext";
import { TriageStatusBadge } from "../dashboard/triage/TriageStatusBadge";
import type { RecruiterApplicationSummary } from "../../types";

interface Props {
  applications: RecruiterApplicationSummary[];
  downloadingId: number | null;
  onSelect: (id: number) => void;
  onMoveStage: (app: RecruiterApplicationSummary) => void;
  onDownloadResume: (
    e: React.MouseEvent,
    app: RecruiterApplicationSummary,
  ) => void;
}

export const PipelineListView: React.FC<Props> = ({
  applications,
  downloadingId,
  onSelect,
  onMoveStage,
  onDownloadResume,
}) => {
  const { blindMode } = useBlindMode();

  return (
    <div className="flex-1 overflow-x-auto overflow-y-auto bg-white rounded-2xl border border-slate-200/80 shadow-xs">
      <table className="w-full min-w-[640px] text-left text-xs">
        <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px] sticky top-0 z-10">
          <tr>
            <th className="py-3 px-5">Candidate</th>
            <th className="py-3 px-4">Current Stage</th>
            <th className="py-3 px-4">Applied Date</th>
            <th className="py-3 px-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {applications.length > 0 ? (
            applications.map((app) => {
              const rawName =
                app.candidateName || app.applicantName || "Candidate";
              const displayName = blindMode ? `Candidate #${app.id}` : rawName;
              const displayHeadline = blindMode
                ? app.candidateHeadline || "Identity masked (Blind Screening)"
                : app.candidateHeadline || app.applicantEmail || "Applicant";
              const initials = blindMode
                ? `#${app.id}`
                : rawName
                    .split(" ")
                    .filter(Boolean)
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .substring(0, 2) || "CA";

              const uid = app.candidateUserId ?? app.applicantUserId;

              return (
                <tr
                  key={app.id}
                  onClick={() => onSelect(app.id)}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <SmartAvatar
                        src={
                          !blindMode && uid
                            ? mediaService.avatarUrlFor(uid)
                            : null
                        }
                        initials={initials}
                        alt={displayName}
                        className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-violet-600 text-white font-bold text-xs shadow-2xs"
                      />
                      <div>
                        <h4 className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
                          {displayName}
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          {displayHeadline}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <TriageStatusBadge status={app.status} />
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-medium">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => onDownloadResume(e, app)}
                        disabled={downloadingId === app.id}
                        title="Download Resume"
                        className="h-8 w-8 p-0 text-slate-500 hover:text-primary-600 border-slate-200 rounded-lg cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 mx-auto" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveStage(app);
                        }}
                        className="h-8 px-2.5 text-xs font-bold text-slate-700 hover:text-primary-600 border-slate-200 rounded-lg cursor-pointer"
                      >
                        <span>Move Stage</span>
                        <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={4} className="py-14 text-center text-slate-400">
                <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-xs text-slate-600">
                  No candidates in this pipeline yet
                </p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
