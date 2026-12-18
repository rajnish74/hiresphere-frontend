import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ExternalLink,
  GitBranch,
  Loader2,
  RefreshCw,
  Star,
  Unlink,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { githubService } from "@/services/githubService";
import { getErrorMessage } from "@/lib/errors";

export const CandidateGithubCard: React.FC = () => {
  const queryClient = useQueryClient();
  const [usernameInput, setUsernameInput] = useState("");

  const queryKey = ["candidate", "github"];

  const { data: gh, isLoading } = useQuery({
    queryKey,
    queryFn: githubService.getMine,
  });

  const syncMutation = useMutation({
    mutationFn: (username: string) => githubService.syncMine(username),
    onSuccess: (synced) => {
      queryClient.setQueryData(queryKey, synced);
      setUsernameInput("");
      toast.success(`Synced GitHub @${synced.username}`);
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not sync GitHub profile")),
  });

  const disconnectMutation = useMutation({
    mutationFn: githubService.disconnectMine,
    onSuccess: () => {
      queryClient.setQueryData(queryKey, null);
      toast.info("GitHub profile disconnected");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not disconnect GitHub")),
  });

  const handleSync = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput.trim()) return;
    syncMutation.mutate(usernameInput.trim());
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
            <GitBranch className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-slate-900">
              GitHub Engineering Profile
            </h3>
            <p className="text-xs text-slate-500">
              Auto-sync your public repos and tech stack — visible to recruiters
              on your applications.
            </p>
          </div>
        </div>

        {gh && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={syncMutation.isPending}
              onClick={() => syncMutation.mutate(gh.username)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncMutation.isPending ? "animate-spin" : ""}`}
              />
              Re-sync
            </button>
            <button
              type="button"
              disabled={disconnectMutation.isPending}
              onClick={() => disconnectMutation.mutate()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              <Unlink className="h-3.5 w-3.5" /> Disconnect
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 py-4 text-xs text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-primary-600" /> Loading
          GitHub data...
        </div>
      ) : !gh ? (
        <form
          onSubmit={handleSync}
          className="flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
            placeholder="GitHub username or URL (e.g. octocat)"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 sm:h-10 sm:flex-1 sm:text-xs"
          />
          <button
            type="submit"
            disabled={!usernameInput.trim() || syncMutation.isPending}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60 sm:h-10"
          >
            {syncMutation.isPending && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            )}
            Sync GitHub
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          {/* Stats Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <div>
              <a
                href={gh.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm font-extrabold text-slate-900 hover:text-primary-600"
              >
                @{gh.username} <ExternalLink className="h-3.5 w-3.5" />
              </a>
              {gh.bio && (
                <p className="mt-0.5 text-xs text-slate-500">{gh.bio}</p>
              )}
            </div>
            <div className="flex items-center gap-4 text-xs font-bold text-slate-700">
              <span>{gh.publicRepos} Repos</span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-amber-500" /> {gh.totalStars}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-slate-400" /> {gh.followers}
              </span>
            </div>
          </div>

          {/* Top Languages */}
          {gh.topLanguages.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400">
                Top stack:
              </span>
              {gh.topLanguages.map((lang) => (
                <span
                  key={lang}
                  className="rounded-full border border-primary-100 bg-primary-50 px-2.5 py-0.5 text-[11px] font-bold text-primary-700"
                >
                  {lang}
                </span>
              ))}
            </div>
          )}

          {/* Top 4 Repos */}
          {gh.topRepos.length > 0 && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {gh.topRepos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-xl border border-slate-200 bg-white p-3 transition-all hover:border-primary-300 hover:shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-slate-900 group-hover:text-primary-600">
                      {repo.name}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-slate-500">
                      <Star className="h-3 w-3 text-amber-400" /> {repo.stars}
                    </span>
                  </div>
                  {repo.description && (
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                      {repo.description}
                    </p>
                  )}
                  {repo.language && (
                    <span className="mt-2 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                      {repo.language}
                    </span>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
