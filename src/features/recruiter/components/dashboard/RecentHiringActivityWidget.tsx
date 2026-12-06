import React from "react";
import { Card } from "@/components/ui/Card";
import {
  History,
  CheckCircle2,
  Calendar,
  Award,
  XCircle,
  FileText,
  UserX,
  MessageSquare,
} from "lucide-react";
import type { EnrichedApplication } from "./CompanyApplicationsTable";

interface RecentHiringActivityWidgetProps {
  applications: EnrichedApplication[];
  onSelectCandidate: (id: number) => void;
}

export const RecentHiringActivityWidget: React.FC<
  RecentHiringActivityWidgetProps
> = ({ applications, onSelectCandidate }) => {
  const activities = React.useMemo(() => {
    const list: {
      id: string;
      appId: number;
      candidateName: string;
      jobTitle: string;
      type:
        | "APPLIED"
        | "SHORTLISTED"
        | "INTERVIEW"
        | "OFFER"
        | "HIRED"
        | "REJECTED"
        | "WITHDRAWN";
      title: string;
      timestamp: string;
      note?: string;
    }[] = [];

    applications.forEach((app) => {
      const name = app.candidateName || app.applicantName || "Candidate";
      const role = app.jobTitle || "Engineering Role";

      if (app.status === "HIRED") {
        list.push({
          id: `${app.id}-hired`,
          appId: app.id,
          candidateName: name,
          jobTitle: role,
          type: "HIRED",
          title: `Offer accepted! ${name} confirmed as Hired`,
          timestamp: app.appliedAt,
        });
      } else if (app.status === "OFFER") {
        list.push({
          id: `${app.id}-offer`,
          appId: app.id,
          candidateName: name,
          jobTitle: role,
          type: "OFFER",
          title: `Formal job offer extended to ${name}`,
          timestamp: app.appliedAt,
        });
      } else if (app.status === "INTERVIEW") {
        list.push({
          id: `${app.id}-interview`,
          appId: app.id,
          candidateName: name,
          jobTitle: role,
          type: "INTERVIEW",
          title: `${name} advanced to Technical Interview round`,
          timestamp: app.appliedAt,
        });
      } else if (app.status === "SHORTLISTED") {
        list.push({
          id: `${app.id}-shortlist`,
          appId: app.id,
          candidateName: name,
          jobTitle: role,
          type: "SHORTLISTED",
          title: `${name} shortlisted from resume screening`,
          timestamp: app.appliedAt,
        });
      } else if (app.status === "WITHDRAWN") {
        list.push({
          id: `${app.id}-withdrawn`,
          appId: app.id,
          candidateName: name,
          jobTitle: role,
          type: "WITHDRAWN",
          title: `Application withdrawn by ${name}`,
          timestamp: app.appliedAt,
        });
      } else if (app.status === "REJECTED") {
        list.push({
          id: `${app.id}-rejected`,
          appId: app.id,
          candidateName: name,
          jobTitle: role,
          type: "REJECTED",
          title: `Application archived for ${name}`,
          timestamp: app.appliedAt,
        });
      }

      list.push({
        id: `${app.id}-applied`,
        appId: app.id,
        candidateName: name,
        jobTitle: role,
        type: "APPLIED",
        title: `${name} applied for ${role}`,
        timestamp: app.appliedAt,
      });
    });

    list.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );

    return list.slice(0, 8);
  }, [applications]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "HIRED":
        return <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />;
      case "OFFER":
        return <Award className="w-3.5 h-3.5 text-emerald-600" />;
      case "INTERVIEW":
        return <Calendar className="w-3.5 h-3.5 text-violet-600" />;
      case "SHORTLISTED":
        return <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />;
      case "WITHDRAWN":
        return <UserX className="w-3.5 h-3.5 text-slate-400" />;
      case "REJECTED":
        return <XCircle className="w-3.5 h-3.5 text-rose-500" />;
      default:
        return <FileText className="w-3.5 h-3.5 text-primary-600" />;
    }
  };

  const getFormatTime = (timestamp: string) => {
    const time = new Date(timestamp).getTime();
    if (Number.isNaN(time)) return "Recent";

    const diffHours = Math.round((Date.now() - time) / (1000 * 60 * 60));
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    return `${diffDays}d ago`;
  };

  if (activities.length === 0) return null;

  return (
    <Card className="bg-white border-slate-200/90 shadow-xs overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-primary-600" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Live Hiring Activity & Audit Stream
          </h3>
        </div>
        <span className="text-[10px] text-slate-400 font-semibold">
          Latest candidate events
        </span>
      </div>

      <div className="divide-y divide-slate-50 p-2 sm:p-3">
        {activities.map((act) => (
          <div
            key={act.id}
            onClick={() => onSelectCandidate(act.appId)}
            className="p-2.5 rounded-xl hover:bg-slate-50/80 transition-colors cursor-pointer flex items-start gap-3 group"
          >
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-white group-hover:shadow-2xs transition-all">
              {getActivityIcon(act.type)}
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-semibold text-slate-800 group-hover:text-primary-600 transition-colors truncate">
                  {act.title}
                </p>
                <span className="text-[10px] text-slate-400 font-medium shrink-0 whitespace-nowrap">
                  {getFormatTime(act.timestamp)}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
                <span>{act.jobTitle}</span>
                {act.note && (
                  <>
                    <span>•</span>
                    <span className="italic flex items-center gap-1 text-slate-500">
                      <MessageSquare className="w-2.5 h-2.5" />
                      {act.note}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
