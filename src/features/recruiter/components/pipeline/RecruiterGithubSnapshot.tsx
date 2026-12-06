import React from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, GitBranch, Star } from "lucide-react";
import { githubService } from "@/services/githubService";

interface RecruiterGithubSnapshotProps {
  candidateUserId: number;
}

export const RecruiterGithubSnapshot: React.FC<
  RecruiterGithubSnapshotProps
> = ({ candidateUserId }) => {
  const { data: gh } = useQuery({
    queryKey: ["recruiter", "candidate-github", candidateUserId],
    queryFn: () => githubService.getForCandidate(candidateUserId),
  });

  if (!gh) return null;

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-slate-800" />
          <a
            href={gh.profileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-900 hover:text-primary-600"
          >
            GitHub · @{gh.username} <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <span className="text-[11px] font-semibold text-slate-500">
          {gh.publicRepos} repos · ★ {gh.totalStars}
        </span>
      </div>

      {gh.topLanguages.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {gh.topLanguages.map((lang) => (
            <span
              key={lang}
              className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700"
            >
              {lang}
            </span>
          ))}
        </div>
      )}

      {gh.topRepos.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {gh.topRepos.map((repo) => (
            <a
              key={repo.name}
              href={repo.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs hover:border-primary-200"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="truncate font-bold text-slate-800">
                  {repo.name}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-500">
                  <Star className="h-3 w-3 text-amber-400" /> {repo.stars}
                </span>
              </div>
              {repo.description && (
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                  {repo.description}
                </p>
              )}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
