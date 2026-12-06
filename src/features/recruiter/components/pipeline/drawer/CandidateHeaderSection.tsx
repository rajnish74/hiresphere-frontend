import React from "react";
import { Button } from "@/components/ui/Button";
import {
  Phone,
  MapPin,
  IndianRupee,
  Calendar,
  FileText,
  Download,
  Loader2,
  ArrowRightCircle,
  ExternalLink,
  Globe,
} from "lucide-react";
import type {
  RecruiterApplicationResponse,
  RecruiterApplicationSummary,
  CandidateProfileView,
} from "../../../types";

interface CandidateHeaderSectionProps {
  details: RecruiterApplicationResponse;
  profile: CandidateProfileView | null;
  candidateDisplayName: string;
  candidateDisplayHeadline: string;
  isDownloading: boolean;
  onDownloadResume: () => void;
  onMoveStage: (application: RecruiterApplicationSummary) => void;
}

export const CandidateHeaderSection: React.FC<CandidateHeaderSectionProps> = ({
  details,
  profile,
  candidateDisplayName,
  candidateDisplayHeadline,
  isDownloading,
  onDownloadResume,
  onMoveStage,
}) => {
  const formatSalary = (val?: number | string) => {
    if (!val) return null;
    const num = typeof val === "string" ? parseFloat(val) : val;
    return isNaN(num) ? String(val) : `₹${num.toLocaleString("en-IN")}`;
  };

  return (
    <div className="space-y-5">
      {/* 1. Stage Status & Move Action Banner */}
      <div className="p-4 rounded-xl bg-primary-50/70 border border-primary-100 flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold text-primary-600 uppercase tracking-wider block">
            Current ATS Stage
          </span>
          <span className="text-sm font-black text-slate-900">
            {details.status}
          </span>
        </div>

        <Button
          size="sm"
          onClick={() => {
            onMoveStage({
              id: details.id,
              candidateName: candidateDisplayName,
              applicantName: candidateDisplayName,
              candidateHeadline: candidateDisplayHeadline,
              status: details.status,
              appliedAt: details.appliedAt,
            });
          }}
          className="h-8 px-3 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
        >
          <span>Move Stage</span>
          <ArrowRightCircle className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* 2. Key Details Grid */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        {details.phone && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
              <Phone className="w-3 h-3" /> Contact Phone
            </span>
            <span className="font-bold text-slate-800 block truncate">
              {details.phone}
            </span>
          </div>
        )}

        {(details.currentLocation || profile?.location) && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
              <MapPin className="w-3 h-3" /> Location
            </span>
            <span className="font-bold text-slate-800 block truncate">
              {details.currentLocation || profile?.location}
            </span>
          </div>
        )}

        {details.expectedSalary != null && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
              <IndianRupee className="w-3 h-3" /> Expected CTC
            </span>
            <span className="font-bold text-emerald-700 block truncate">
              {formatSalary(details.expectedSalary)}
            </span>
          </div>
        )}

        {details.availableFrom && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Available From
            </span>
            <span className="font-bold text-slate-800 block truncate">
              {details.availableFrom}
            </span>
          </div>
        )}
      </div>

      {/* 3. Social & Portfolio Links (Inline Brand SVGs) */}
      {profile &&
        (profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl) && (
          <div className="flex items-center gap-2 flex-wrap">
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3 ml-0.5 opacity-60" />
              </a>
            )}

            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold hover:bg-slate-200 transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3 ml-0.5 opacity-60" />
              </a>
            )}

            {profile.portfolioUrl && (
              <a
                href={profile.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-50 text-violet-700 border border-violet-200 text-xs font-semibold hover:bg-violet-100 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Portfolio</span>
                <ExternalLink className="w-3 h-3 ml-0.5 opacity-60" />
              </a>
            )}
          </div>
        )}

      {/* 4. Resume Action Card */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0 pr-2">
            <FileText className="w-4 h-4 text-primary-600 shrink-0" />
            <span className="text-xs font-bold text-slate-900 truncate">
              {details.resumeName || "Candidate_Resume.pdf"}
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={onDownloadResume}
            disabled={isDownloading}
            className="h-8 px-3 text-xs font-semibold rounded-lg cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>Download Resume</span>
          </Button>
        </div>
      </div>

      {/* 5. Candidate Pitch / Cover Letter */}
      {(details.coverLetter || profile?.summary) && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-900">
            Candidate Pitch & Summary
          </h4>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">
            {details.coverLetter || profile?.summary}
          </div>
        </div>
      )}
    </div>
  );
};
