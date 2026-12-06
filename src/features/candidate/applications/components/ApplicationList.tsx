import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatDate, initials, timeAgo } from "@/lib/format";
import { PAGE_SIZE } from "../hooks/useApplications";
import type { ApplicationSummaryDTO } from "../types";
import { StatusPill } from "./StatusPill";

interface Props {
  items: ApplicationSummaryDTO[];
  total: number;
  page: number;
  totalPages: number;
  isFetching: boolean;
  onOpen: (id: number) => void;
  onPage: (page: number) => void;
}

const Logo: React.FC<{ name: string }> = ({ name }) => (
  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-xs font-bold text-white shadow-xs">
    {initials(name)}
  </div>
);

export const ApplicationList: React.FC<Props> = ({
  items,
  total,
  page,
  totalPages,
  isFetching,
  onOpen,
  onPage,
}) => {
  const from = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min((page + 1) * PAGE_SIZE, total);

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-opacity ${isFetching ? "opacity-70" : ""}`}
    >
      {/* Desktop / tablet: table */}
      <table className="hidden w-full text-left md:table">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <th className="px-6 py-3">Job</th>
            <th className="px-6 py-3">Applied</th>
            <th className="px-6 py-3">Last update</th>
            <th className="px-6 py-3">Status</th>
            <th className="w-10 px-3 py-3">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {items.map((a) => (
            <tr
              key={a.id}
              tabIndex={0}
              onClick={() => onOpen(a.id)}
              onKeyDown={(e) =>
                (e.key === "Enter" || e.key === " ") &&
                (e.preventDefault(), onOpen(a.id))
              }
              className="group cursor-pointer transition-colors hover:bg-slate-50/80 focus-visible:bg-slate-50 focus-visible:outline-none"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3.5">
                  <Logo name={a.companyName} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900 transition-colors group-hover:text-primary-600">
                      {a.jobTitle}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {a.companyName}
                    </p>
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                <p className="font-medium">{formatDate(a.appliedAt)}</p>
                <p className="text-[11px] text-slate-400">
                  {timeAgo(a.appliedAt)}
                </p>
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                {timeAgo(a.updatedAt)}
              </td>
              <td className="px-6 py-4">
                <StatusPill status={a.status} />
              </td>
              <td className="px-3 py-4 text-slate-300 group-hover:text-primary-500">
                <ChevronRight className="h-4 w-4" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Phones: cards. The table used to be cut off and lost Status and Actions. */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {items.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => onOpen(a.id)}
              className="flex w-full cursor-pointer items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-slate-50 active:bg-slate-100"
            >
              <Logo name={a.companyName} />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div>
                  <p className="truncate text-sm font-bold text-slate-900">
                    {a.jobTitle}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {a.companyName}
                  </p>
                </div>
                <StatusPill status={a.status} />
                <p className="text-[11px] text-slate-400">
                  Applied {timeAgo(a.appliedAt)} · Updated{" "}
                  {timeAgo(a.updatedAt)}
                </p>
              </div>
              <ChevronRight className="mt-3 h-4 w-4 shrink-0 text-slate-300" />
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:px-6">
        <span>
          Showing{" "}
          <strong className="text-slate-800">
            {from}-{to}
          </strong>{" "}
          of <strong className="text-slate-800">{total}</strong>
        </span>
        {totalPages > 1 && (
          <nav aria-label="Pagination" className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => onPage(page - 1)}
              className="h-8 cursor-pointer disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Previous
            </Button>
            <span className="px-1 font-semibold">
              Page {page + 1} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page + 1 >= totalPages}
              onClick={() => onPage(page + 1)}
              className="h-8 cursor-pointer disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
};
