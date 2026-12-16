import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, GitBranch, Search } from "lucide-react";
import { skillGraphService } from "@/services/skillGraphService";

const REL_LABELS: Record<string, string> = {
  IMPLIES: "Implies",
  RELATED_TO: "Transferable",
  PREREQUISITE_OF: "Prerequisite for",
};

export const SkillNodeExplorerPanel: React.FC = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [focusSlug, setFocusSlug] = useState("spring-boot");

  const { data, isLoading } = useQuery({
    queryKey: ["skill-graph", "explore", query, category, focusSlug],
    queryFn: () =>
      skillGraphService.explore({
        query: query.trim() || undefined,
        category: category || undefined,
        focusSlug: focusSlug || undefined,
      }),
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skill or alias (e.g. postgres, k8s, nextjs, spring)..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-800 outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory("")}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
              category === ""
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All ({data?.totalNodes ?? 0})
          </button>
          {(data?.categories ?? []).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                category === cat
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat.replace("_", " ")}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : (
          <div className="grid max-h-[460px] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
            {(data?.nodes ?? []).map((node) => {
              const active = data?.focusedNode?.slug === node.slug;
              return (
                <button
                  key={node.slug}
                  type="button"
                  onClick={() => setFocusSlug(node.slug)}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                    active
                      ? "border-indigo-500 bg-indigo-50/70 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">
                    {node.displayName}
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {node.category.replace("_", " ")}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
        {data?.focusedNode ? (
          <div className="space-y-4">
            <div>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                {data.focusedNode.category.replace("_", " ")}
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                {data.focusedNode.displayName}
              </h3>
              {data.focusedNode.description && (
                <p className="mt-1 text-xs text-slate-600">
                  {data.focusedNode.description}
                </p>
              )}
            </div>

            {data.focusedNode.aliases.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Normalized Aliases
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {data.focusedNode.aliases.map((alias) => (
                    <span
                      key={alias}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {alias}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <GitBranch className="h-3.5 w-3.5 text-indigo-600" />
                Connected Skills ({data.neighbors.length})
              </div>
              <div className="mt-2.5 space-y-2">
                {data.neighbors.map((n, idx) => (
                  <button
                    key={`${n.slug}-${n.relationType}-${idx}`}
                    type="button"
                    onClick={() => setFocusSlug(n.slug)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {n.displayName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {n.direction === "OUTGOING"
                          ? (REL_LABELS[n.relationType] ?? n.relationType)
                          : `Feeds into (${REL_LABELS[n.relationType] ?? n.relationType})`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                        {n.weightPercent}%
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Select a skill node to inspect its graph edges.
          </p>
        )}
      </div>
    </div>
  );
};
