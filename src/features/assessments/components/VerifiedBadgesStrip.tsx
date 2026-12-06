import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Award, CheckCircle2 } from "lucide-react";
import { assessmentService } from "@/services/assessmentService";

interface Props {
  candidateUserId: number;
}

export const VerifiedBadgesStrip: React.FC<Props> = ({ candidateUserId }) => {
  const { data: badges = [] } = useQuery({
    queryKey: ["verified-badges", candidateUserId],
    queryFn: () => assessmentService.getVerifiedBadges(candidateUserId),
    enabled: candidateUserId > 0,
  });

  if (badges.length === 0) return null;

  return (
    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3 space-y-2">
      <p className="text-[11px] font-bold text-emerald-900 inline-flex items-center gap-1.5">
        <Award className="w-3.5 h-3.5 text-emerald-600" />
        HireSphere Verified Skills
      </p>
      <div className="flex flex-wrap gap-1.5">
        {badges.map((b) => (
          <span
            key={b.skillTopic}
            className="inline-flex items-center gap-1 rounded-lg bg-white border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 shadow-2xs"
          >
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            {b.skillTopic} · {b.bestScorePct}%
          </span>
        ))}
      </div>
    </div>
  );
};
