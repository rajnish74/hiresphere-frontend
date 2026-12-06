import React from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ArrowRight, Inbox } from "lucide-react";
import { timeAgo } from "@/lib/format";
import type { ApplicationStatus, RecentAppItem } from "../types";

// One dot colour per outcome. It used to be red for everything except three statuses,
// so "Hired" and "Offer received" showed a red dot.
const DOT: Record<ApplicationStatus, string> = {
  "in-review": "bg-blue-500",
  shortlisted: "bg-emerald-500",
  interview: "bg-violet-500",
  offer: "bg-amber-500",
  hired: "bg-emerald-700",
  rejected: "bg-rose-400",
};

interface Props {
  applications: RecentAppItem[];
}

export const RecentApplicationsCard: React.FC<Props> = ({ applications }) => {
  const navigate = useNavigate();

  return (
    <Card className="overflow-hidden p-0 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Recent applications
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Open one to see its full timeline
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/applications")}
          className="flex cursor-pointer items-center gap-1 text-xs font-bold text-primary-600 hover:text-primary-700"
        >
          View all <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {applications.length > 0 ? (
        <ul className="divide-y divide-slate-100">
          {applications.map((app) => (
            <li key={app.id}>
              <button
                type="button"
                onClick={() => navigate(`/applications?open=${app.id}`)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50/80"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${app.logoBg} text-xs font-bold text-white shadow-xs`}
                  >
                    {app.logo}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold leading-snug text-slate-900">
                      {app.role}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {app.company}
                      <span className="text-slate-300"> · </span>
                      <span className="text-slate-400">
                        {timeAgo(app.updatedAt)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${DOT[app.status]}`}
                    aria-hidden="true"
                  />
                  <Badge variant={app.status}>{app.statusLabel}</Badge>
                </div>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-3 p-12 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <Inbox className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-700">
              No applications yet
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Explore openings and apply to track status here.
            </p>
          </div>
        </div>
      )}
    </Card>
  );
};
