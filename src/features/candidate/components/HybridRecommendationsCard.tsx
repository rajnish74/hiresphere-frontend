import React from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, RefreshCw, Sparkles, Zap } from "lucide-react";
import { recommendationService } from "@/services/recommendationService";

export const HybridRecommendationsCard: React.FC = () => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["candidate", "hybrid-recommendations"],
    queryFn: () => recommendationService.getFeed(false),
  });

  const refreshMutation = useMutation({
    mutationFn: () => recommendationService.getFeed(true),
    onSuccess: (fresh) => {
      queryClient.setQueryData(["candidate", "hybrid-recommendations"], fresh);
    },
  });

  if (isLoading) {
    return <div className="h-44 animate-pulse rounded-2xl bg-slate-100" />;
  }
  if (!data || data.recommendations.length === 0) return null;

  const isRedisHit = data.cacheStatus === "REDIS_HIT";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Recommended For You (Hybrid AI + Skill Graph)
            </h2>
            <p className="text-xs text-slate-500">
              Ranked across {data.candidatesEvaluatedJobs} open roles · Excludes
              already applied
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
              isRedisHit
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-indigo-200 bg-indigo-50 text-indigo-700"
            }`}
          >
            <Zap className="h-3 w-3" />
            {isRedisHit ? "Redis Hit" : "Computed"} · {data.computeTimeMs}ms
          </span>
          <button
            type="button"
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw
              className={`h-3 w-3 ${refreshMutation.isPending ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {data.recommendations.map((job) => (
          <Link
            key={job.jobId}
            to={`/jobs/${job.jobId}`}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/30"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 group-hover:text-indigo-700">
                    {job.title}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {job.companyName} · {job.workMode}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-indigo-600 px-2 py-0.5 text-[11px] font-black text-white">
                  {job.hybridScore}%
                </span>
              </div>

              <div className="flex flex-wrap gap-1">
                {job.reasons.map((r) => (
                  <span
                    key={r}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-indigo-600">
              <span>{job.location ?? "Flexible location"}</span>
              <span className="inline-flex items-center gap-0.5">
                View <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
