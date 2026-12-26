import React, { useMemo, useState } from "react";
import {
  AlertOctagon,
  ChevronLeft,
  ChevronRight,
  Search,
  ShieldCheck,
} from "lucide-react";

export interface ErrorLogRow {
  id: number;
  createdAt: string;
  httpMethod: string;
  path: string;
  exceptionClass: string;
  message?: string | null;
  requestId?: string | null;
}

interface Props {
  errors: ErrorLogRow[];
  isLoading: boolean;
}

const PAGE_SIZE = 10;

export const AdminErrorTable: React.FC<Props> = ({ errors, isLoading }) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return errors;
    return errors.filter((e) =>
      [
        e.httpMethod,
        e.path,
        e.exceptionClass,
        e.message ?? "",
        e.requestId ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [errors, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(start, start + PAGE_SIZE);

  if (isLoading) {
    return <div className="h-32 animate-pulse rounded-xl bg-slate-100" />;
  }

  if (errors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <ShieldCheck className="h-8 w-8 text-emerald-500" />
        <p className="mt-2 text-sm font-bold text-slate-800">
          All clear — zero 5xx server errors recorded!
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          Click &ldquo;Log Test&rdquo; above to verify the monitor, or open
          Sentry for full distributed traces.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by endpoint, exception, message, or request ID..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
          />
        </div>
        <span className="text-xs font-medium text-slate-500">
          Showing {filtered.length === 0 ? 0 : start + 1}–
          {Math.min(start + PAGE_SIZE, filtered.length)} of {filtered.length}
        </span>
      </div>

      {pageRows.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">
          No error logs match &ldquo;{search}&rdquo;.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 pr-3">Endpoint</th>
                <th className="py-2 pr-3">Exception</th>
                <th className="py-2 pr-3">Message</th>
                <th className="py-2 text-right">Request ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 align-top">
              {pageRows.map((err) => (
                <tr key={err.id}>
                  <td className="py-2.5 pr-3 whitespace-nowrap text-slate-500">
                    {new Date(err.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap font-mono text-[11px]">
                    <span className="mr-1.5 rounded bg-rose-50 px-1.5 py-0.5 font-bold text-rose-700">
                      {err.httpMethod}
                    </span>
                    <span className="text-slate-800">{err.path}</span>
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap font-mono text-[11px] font-bold text-slate-800">
                    <span className="inline-flex items-center gap-1">
                      <AlertOctagon className="h-3.5 w-3.5 text-rose-500" />
                      {err.exceptionClass}
                    </span>
                  </td>
                  <td className="min-w-[240px] py-2.5 pr-3 text-slate-600">
                    {err.message || "—"}
                  </td>
                  <td className="py-2.5 text-right whitespace-nowrap font-mono text-[11px] text-slate-400">
                    {err.requestId || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Previous
          </button>
          <span className="text-xs font-semibold text-slate-600">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
