import React from "react";
import { Card } from "@/components/ui/Card";
import { daysUntil, formatDate, plural } from "@/lib/format";

interface Props {
  postedTime: string;
  applicants: number;
  jobType: string;
  workMode: string;
  experience: string;
  salary: string | null;
  expiresAt: string | null;
}

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex items-center justify-between gap-4">
    <dt className="text-slate-400">{label}</dt>
    <dd className="text-right font-semibold text-slate-800">{children}</dd>
  </div>
);

export const JobHighlightsSidebar: React.FC<Props> = ({
  postedTime,
  applicants,
  jobType,
  workMode,
  experience,
  salary,
  expiresAt,
}) => {
  const left = daysUntil(expiresAt);
  return (
    <Card className="space-y-3 p-6 shadow-xs">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
        Job snapshot
      </h3>
      <dl className="space-y-2.5 text-xs">
        <Row label="Posted">{postedTime}</Row>
        {expiresAt && (
          <Row label="Apply by">
            {formatDate(expiresAt)}
            {left !== null && left >= 0 && left <= 7 && (
              <span className="ml-1.5 text-amber-600">({left}d left)</span>
            )}
          </Row>
        )}
        <Row label="Applicants">
          {applicants === 0 ? "Be the first" : plural(applicants, "applicant")}
        </Row>
        <Row label="Type">{jobType}</Row>
        <Row label="Work mode">{workMode}</Row>
        <Row label="Experience">{experience}</Row>
        <Row label="Salary">{salary ?? "Not disclosed"}</Row>
      </dl>
    </Card>
  );
};
