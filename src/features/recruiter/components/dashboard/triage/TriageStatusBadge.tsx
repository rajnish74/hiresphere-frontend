import React from "react";
import {
  CheckCircle2,
  Calendar,
  Award,
  XCircle,
  MinusCircle,
} from "lucide-react";
import type { ApplicationStatus } from "../../../types";

interface TriageStatusBadgeProps {
  status: ApplicationStatus;
}

export const TriageStatusBadge: React.FC<TriageStatusBadgeProps> = ({
  status,
}) => {
  switch (status) {
    case "APPLIED":
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary-700 bg-primary-50 px-2.5 py-1 rounded-full border border-primary-200/90 whitespace-nowrap shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-600 animate-pulse" />
          <span>New Applied</span>
        </span>
      );
    case "SHORTLISTED":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200/90 whitespace-nowrap shadow-2xs">
          <CheckCircle2 className="w-3 h-3 text-amber-600" />
          <span>Shortlisted</span>
        </span>
      );
    case "INTERVIEW":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-violet-700 bg-violet-50 px-2.5 py-1 rounded-full border border-violet-200/90 whitespace-nowrap shadow-2xs">
          <Calendar className="w-3 h-3 text-violet-600" />
          <span>Interviewing</span>
        </span>
      );
    case "OFFER":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/90 whitespace-nowrap shadow-2xs">
          <Award className="w-3 h-3 text-emerald-600" />
          <span>Offer Extended</span>
        </span>
      );
    case "HIRED":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200/90 whitespace-nowrap shadow-2xs">
          <CheckCircle2 className="w-3 h-3 text-teal-600" />
          <span>Hired</span>
        </span>
      );
    case "REJECTED":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200/90 whitespace-nowrap shadow-2xs">
          <XCircle className="w-3 h-3 text-rose-600" />
          <span>Declined</span>
        </span>
      );
    case "WITHDRAWN":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 whitespace-nowrap shadow-2xs">
          <MinusCircle className="w-3 h-3 text-slate-400" />
          <span>Withdrawn</span>
        </span>
      );
    default:
      return (
        <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 whitespace-nowrap">
          {status}
        </span>
      );
  }
};
