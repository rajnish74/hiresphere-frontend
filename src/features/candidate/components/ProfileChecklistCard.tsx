import React from "react";
import { Link } from "react-router-dom";
import { Check, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { ChecklistItem } from "../hooks/useCandidateDashboard";

interface Props {
  percentage: number;
  items: ChecklistItem[];
}

const R = 30;
const C = 2 * Math.PI * R;

/** Profile strength as a to-do list: every open item says what it is worth. */
export const ProfileChecklistCard: React.FC<Props> = ({
  percentage,
  items,
}) => {
  const level =
    percentage >= 80
      ? {
          label: "Strong",
          cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
          ring: "text-emerald-500",
        }
      : percentage >= 40
        ? {
            label: "Good",
            cls: "bg-primary-50 text-primary-700 border-primary-100",
            ring: "text-primary-600",
          }
        : {
            label: "Getting started",
            cls: "bg-amber-50 text-amber-700 border-amber-200",
            ring: "text-amber-500",
          };

  const open = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);

  return (
    <Card className="space-y-4 p-5 shadow-xs">
      <div className="flex items-center gap-4">
        <div className="relative h-[72px] w-[72px] shrink-0">
          <svg
            viewBox="0 0 72 72"
            className="h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="36"
              cy="36"
              r={R}
              fill="none"
              strokeWidth="7"
              className="stroke-slate-100"
            />
            <circle
              cx="36"
              cy="36"
              r={R}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - percentage / 100)}
              className={`stroke-current transition-all duration-500 ${level.ring}`}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-slate-900">
            {percentage}%
          </span>
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-900">Profile strength</h2>
          <span
            className={`mt-1 inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold ${level.cls}`}
          >
            {level.label}
          </span>
        </div>
      </div>

      {open.length === 0 ? (
        <p className="rounded-xl bg-emerald-50 px-3.5 py-3 text-xs font-medium text-emerald-700">
          Your profile is complete. Recruiters see everything they need.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {open.map((i) => (
            <li key={i.key}>
              <Link
                to={`/profile?tab=${i.tab}`}
                className="group flex items-center gap-3 rounded-xl border border-slate-200/80 px-3 py-2.5 text-xs transition-colors hover:border-primary-200 hover:bg-primary-50/40"
              >
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-slate-300 group-hover:border-primary-400" />
                <span className="min-w-0 flex-1 truncate font-semibold text-slate-700">
                  {i.label}
                </span>
                <span className="shrink-0 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700">
                  +{i.points}%
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-primary-500" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {done.length > 0 && open.length > 0 && (
        <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <Check className="h-3 w-3 text-emerald-500" /> {done.length} of{" "}
          {items.length} done
        </p>
      )}
    </Card>
  );
};
