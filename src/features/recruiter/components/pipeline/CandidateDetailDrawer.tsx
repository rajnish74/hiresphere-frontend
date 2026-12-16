import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { recruiterService } from "@/services/recruiterService";
import { CandidateHeaderSection } from "./drawer/CandidateHeaderSection";
import { CandidateBackgroundSection } from "./drawer/CandidateBackgroundSection";
import { CandidateTimelineSection } from "./drawer/CandidateTimelineSection";
import {
  CandidateDrawerTabs,
  type CandidateDrawerTab,
} from "./CandidateDrawerTabs";
import { ApplicantAiSummaryCard } from "./ApplicantAiSummaryCard";
import { RecruiterGithubSnapshot } from "./RecruiterGithubSnapshot";
import { RecruiterTalentPoolCard } from "./RecruiterTalentPoolCard";
import { RecruiterInterviewSchedulerPanel } from "@/features/interviews/components/RecruiterInterviewSchedulerPanel";
import { RecruiterScorecardsPanel } from "../RecruiterScorecardsPanel";
import { RecruiterOfferCard } from "../RecruiterOfferCard";
import { ApplicationChatPanel } from "@/features/messaging/components/ApplicationChatPanel";
import { VerifiedBadgesStrip } from "@/features/assessments/components/VerifiedBadgesStrip";
import { RecruiterScreeningCard } from "@/features/screening/components/RecruiterScreeningCard";
import { RecruiterInterviewKitPanel } from "@/features/ai/components/RecruiterInterviewKitPanel";

import type {
  RecruiterApplicationResponse,
  RecruiterApplicationSummary,
  CandidateProfileView,
} from "../../types";
import { RecruiterCandidateSkillGraphCard } from "@/features/skill-graph/RecruiterCandidateSkillGraphCard";
import { RecruiterWorkSampleCard } from "@/services/components/RecruiterWorkSampleCard";
import { RecruiterBehavioralCard } from "@/features/behavioral/components/RecruiterBehavioralCard";

interface CandidateDetailDrawerProps {
  applicationId: number | null;
  onClose: () => void;
  onMoveStage: (application: RecruiterApplicationSummary) => void;
}

export const CandidateDetailDrawer: React.FC<CandidateDetailDrawerProps> = ({
  applicationId,
  onClose,
  onMoveStage,
}) => {
  const [details, setDetails] = useState<RecruiterApplicationResponse | null>(
    null,
  );
  const [profile, setProfile] = useState<CandidateProfileView | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<CandidateDrawerTab>("OVERVIEW");

  useEffect(() => {
    if (!applicationId) return;
    setActiveTab("OVERVIEW");

    const fetchAllData = async () => {
      setIsLoading(true);
      try {
        const appRes =
          await recruiterService.getApplicationDetail(applicationId);
        if (appRes?.data) {
          const appData: RecruiterApplicationResponse = appRes.data;
          setDetails(appData);

          const targetUserId =
            appData.candidateUserId || appData.applicantUserId;
          if (targetUserId) {
            try {
              const profileRes =
                await recruiterService.viewCandidateProfile(targetUserId);
              if (profileRes?.data) setProfile(profileRes.data);
            } catch {
              // Profile may be private or incomplete
            }
          }
        }
      } catch {
        toast.error("Failed to load candidate application details");
        onClose();
      } finally {
        setIsLoading(false);
      }
    };

    void fetchAllData();
  }, [applicationId, onClose]);

  useEffect(() => {
    if (!applicationId) return;
    const onRealtime = async () => {
      try {
        const appRes =
          await recruiterService.getApplicationDetail(applicationId);
        if (appRes?.data) setDetails(appRes.data);
      } catch {
        // silent background refresh
      }
    };
    window.addEventListener("hiresphere:realtime-sync", onRealtime);
    return () =>
      window.removeEventListener("hiresphere:realtime-sync", onRealtime);
  }, [applicationId]);

  if (!applicationId) return null;

  const candidateDisplayName =
    details?.candidateName ||
    details?.applicantName ||
    profile?.fullName ||
    "Candidate";
  const candidateDisplayHeadline =
    details?.candidateHeadline ||
    profile?.headline ||
    details?.applicantEmail ||
    "Applicant";
  const targetUserId = details?.candidateUserId || details?.applicantUserId;

  const handleDownloadResume = async () => {
    if (!details) return;
    setIsDownloading(true);
    try {
      const blob = await recruiterService.downloadCandidateResume(details.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeName = candidateDisplayName.replace(/\s+/g, "_");
      a.download = `${safeName}_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Resume downloaded");
    } catch {
      toast.error("Resume file could not be loaded");
    } finally {
      setIsDownloading(false);
    }
  };

  const initials =
    candidateDisplayName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "CA";

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      <div className="relative z-10 w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary-600 to-violet-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
              {initials}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                {candidateDisplayName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                {candidateDisplayHeadline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <CandidateDrawerTabs activeTab={activeTab} onChange={setActiveTab} />

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-3">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            <p className="text-xs text-slate-400 font-medium">
              Loading candidate 360° profile &amp; resume data...
            </p>
          </div>
        ) : details ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {activeTab === "OVERVIEW" && (
              <>
                {targetUserId && (
                  <VerifiedBadgesStrip candidateUserId={targetUserId} />
                )}
                <CandidateHeaderSection
                  details={details}
                  profile={profile}
                  candidateDisplayName={candidateDisplayName}
                  candidateDisplayHeadline={candidateDisplayHeadline}
                  isDownloading={isDownloading}
                  onDownloadResume={handleDownloadResume}
                  onMoveStage={onMoveStage}
                />
                <ApplicantAiSummaryCard applicationId={details.id} />
                {details.jobId && targetUserId && (
                  <RecruiterCandidateSkillGraphCard
                    jobId={details.jobId}
                    candidateUserId={targetUserId}
                  />
                )}
                {targetUserId && (
                  <RecruiterTalentPoolCard candidateUserId={targetUserId} />
                )}
              </>
            )}

            {activeTab === "ASSESSMENTS" && (
              <div className="space-y-4">
                <RecruiterScreeningCard
                  applicationId={details.id}
                  applicationStatus={details.status}
                />
                <RecruiterWorkSampleCard applicationId={details.id} />
                <RecruiterBehavioralCard applicationId={details.id} />
              </div>
            )}

            {activeTab === "OFFER" && (
              <div className="space-y-4">
                <RecruiterOfferCard
                  applicationId={details.id}
                  status={details.status}
                />
              </div>
            )}

            {activeTab === "BACKGROUND" && (
              <div className="space-y-4">
                <CandidateBackgroundSection profile={profile} />
                {targetUserId && (
                  <RecruiterGithubSnapshot candidateUserId={targetUserId} />
                )}
              </div>
            )}

            {activeTab === "TIMELINE" && (
              <CandidateTimelineSection timeline={details.timeline} />
            )}

            {activeTab === "AI_KIT" && (
              <RecruiterInterviewKitPanel applicationId={details.id} />
            )}

            {activeTab === "SCHEDULE" && (
              <RecruiterInterviewSchedulerPanel
                applicationId={details.id}
                applicationStatus={details.status}
              />
            )}

            {activeTab === "CHAT" && (
              <ApplicationChatPanel applicationId={details.id} />
            )}

            {activeTab === "SCORECARD" && (
              <RecruiterScorecardsPanel applicationId={details.id} />
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
