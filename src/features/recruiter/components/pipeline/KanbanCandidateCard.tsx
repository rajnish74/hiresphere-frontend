import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import { mediaService } from "@/services/mediaService";
import { recruiterService } from "@/services/recruiterService";
import { useBlindMode } from "@/features/recruiter/context/BlindModeContext";
import { Clock, ArrowRightCircle, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { RecruiterApplicationSummary } from "../../types";

interface KanbanCandidateCardProps {
  application: RecruiterApplicationSummary;
  onSelect: (id: number) => void;
  onMoveStage: (application: RecruiterApplicationSummary) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent, app: RecruiterApplicationSummary) => void;
  onDragEnd?: () => void;
}

export const KanbanCandidateCard: React.FC<KanbanCandidateCardProps> = ({
  application,
  onSelect,
  onMoveStage,
  draggable,
  onDragStart,
  onDragEnd,
}) => {
  const { blindMode } = useBlindMode();
  const [isDownloading, setIsDownloading] = useState(false);

  const rawName =
    application.candidateName || application.applicantName || "Candidate";
  const displayName = blindMode ? `Candidate #${application.id}` : rawName;
  const displayHeadline = blindMode
    ? application.candidateHeadline || "Identity masked (Blind Screening)"
    : application.candidateHeadline ||
      application.applicantEmail ||
      "Applicant";

  const initials = blindMode
    ? `#${application.id}`
    : rawName
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2) || "CA";

  const handleDownloadResume = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDownloading(true);
    try {
      const blob = await recruiterService.downloadCandidateResume(
        application.id,
      );
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${displayName.replace(/\s+/g, "_")}_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Resume Downloaded");
    } catch {
      toast.error("Resume not available or could not be loaded");
    } finally {
      setIsDownloading(false);
    }
  };

  const formattedDate = new Date(application.appliedAt).toLocaleDateString(
    "en-IN",
    {
      month: "short",
      day: "numeric",
    },
  );

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart ? (e) => onDragStart(e, application) : undefined}
      onDragEnd={onDragEnd}
    >
      <Card
        onClick={() => onSelect(application.id)}
        className="p-3.5 bg-white border-slate-200 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group space-y-3"
      >
        {/* Header: Avatar, Name & Headline */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <SmartAvatar
              src={
                !blindMode &&
                (application.candidateUserId ?? application.applicantUserId)
                  ? mediaService.avatarUrlFor(
                      (application.candidateUserId ??
                        application.applicantUserId) as number,
                    )
                  : null
              }
              initials={initials}
              alt={displayName}
              className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-violet-600 text-white font-bold text-xs shadow-2xs"
            />
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-900 group-hover:text-primary-600 transition-colors truncate">
                {displayName}
              </h4>
              <p className="text-[11px] text-slate-400 truncate leading-tight">
                {displayHeadline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadResume}
            disabled={isDownloading}
            title="Download Resume"
            className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-primary-50 text-slate-400 hover:text-primary-600 flex items-center justify-center transition-colors shrink-0 border border-slate-200/80 cursor-pointer"
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Footer: Applied Date & Move Action */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
            <Clock className="w-3 h-3" />
            <span>Applied {formattedDate}</span>
          </div>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onMoveStage(application);
            }}
            className="h-6 px-2 text-[11px] font-bold text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg cursor-pointer flex items-center gap-1"
          >
            <span>Move</span>
            <ArrowRightCircle className="w-3 h-3" />
          </Button>
        </div>
      </Card>
    </div>
  );
};
