import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { FunnelStage } from "../hooks/useCandidateDashboard";

const ACCENT: Record<FunnelStage["key"], string> = {
  APPLIED: "border-t-blue-500",
  SHORTLISTED: "border-t-emerald-500",
  INTERVIEW: "border-t-violet-500",
  OFFER: "border-t-amber-500",
  HIRED: "border-t-emerald-700",
};

interface Props {
  stages: FunnelStage[];
  closed: { rejected: number; withdrawn: number };
  total: number;
}

/** Where every application currently sits, left to right. */
export const ApplicationFunnel: React.FC<Props> = ({
  stages,
  closed,
  total,
}) => {
  const closedTotal = closed.rejected + closed.withdrawn;

  return (
    <Card className="space-y-4 p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Your pipeline</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Where each application stands right now
          </p>
        </div>
        <Link
          to="/applications"
          className="shrink-0 text-xs font-bold text-primary-600 hover:text-primary-700"
        >
          View all →
        </Link>
      </div>

      {total === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 py-8 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No applications yet
          </p>
          <p className="mx-auto max-w-xs text-xs text-slate-400">
            Once you apply, you will see each application move through these
            stages.
          </p>
          <Link to="/jobs">
            <Button
              size="sm"
              className="h-9 cursor-pointer rounded-xl px-4 text-xs font-bold"
            >
              <Search className="mr-1.5 h-3.5 w-3.5" /> Browse jobs
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {stages.map((s, i) => (
              <li key={s.key} className="relative">
                <Link
                  to="/applications"
                  className={`block rounded-xl border border-t-4 border-slate-200/80 bg-slate-50/60 px-3 py-3 transition-colors hover:bg-white ${ACCENT[s.key]} ${
                    s.count === 0 ? "opacity-60" : ""
                  }`}
                >
                  <p className="text-2xl font-extrabold leading-none text-slate-900">
                    {s.count}
                  </p>
                  <p className="mt-1.5 text-[11px] font-semibold text-slate-500">
                    {s.label}
                  </p>
                </Link>
                {i < stages.length - 1 && (
                  <ChevronRight
                    aria-hidden="true"
                    className="absolute -right-2.5 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-slate-300 sm:block"
                  />
                )}
              </li>
            ))}
          </ol>

          {closedTotal > 0 && (
            <p className="text-[11px] text-slate-400">
              {closedTotal} closed
              {closed.rejected > 0 && ` · ${closed.rejected} rejected`}
              {closed.withdrawn > 0 && ` · ${closed.withdrawn} withdrawn`}
            </p>
          )}
        </>
      )}
    </Card>
  );
};
