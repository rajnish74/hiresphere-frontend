import React from "react";

import { CheckCircle2, ShieldCheck, Sparkles, Workflow } from "lucide-react";

import { useAuthBannerStats } from "./useAuthBannerStats";

const POINTS = [
  {
    icon: ShieldCheck,
    title: "Verified employers only",
    text: "Companies are reviewed and approved before they can post a job.",
  },
  {
    icon: Sparkles,
    title: "See your skill match",
    text: "Compare your skills with each role before you apply.",
  },
  {
    icon: Workflow,
    title: "Track every stage",
    text: "Applied, shortlisted, interview, offer: you always know where you stand.",
  },
];

export const AuthSideBanner: React.FC = () => {
  const stats = useAuthBannerStats();

  return (
    <div className="hidden lg:flex lg:w-1/2 h-full bg-gradient-to-br from-primary-900 via-primary-950 to-slate-950 p-12 xl:p-16 flex-col justify-between relative overflow-hidden text-white shrink-0">
      <div className="absolute -top-32 -right-32 w-[450px] h-[450px] bg-primary-500/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-[90px] pointer-events-none" />

      <div className="relative z-10 flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 px-4 py-2 rounded-full w-fit shadow-lg">
        <CheckCircle2 className="w-4 h-4 text-emerald-300" />
        <span className="text-xs font-semibold tracking-wide text-primary-100">
          Direct hiring platform
        </span>
      </div>

      <div className="relative z-10 space-y-8 max-w-lg my-auto">
        <div className="space-y-3">
          <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight">
            Connecting ambitious talent <br />
            with verified tech teams.
          </h2>
          <p className="text-sm text-primary-200/80 leading-relaxed">
            Build one profile, apply directly to hiring teams, and follow the
            status of every application.
          </p>
        </div>

        <ul className="space-y-4">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-primary-200">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-primary-200/80">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Real numbers from the API, hidden if unavailable */}
      {stats && (
        <div className="relative z-10 flex items-center justify-between pt-6 border-t border-white/10 text-xs text-primary-200">
          {stats.map((s, i) => (
            <React.Fragment key={s.label}>
              {i > 0 && <div className="h-8 w-px bg-white/10" />}
              <div>
                <span className="text-lg font-extrabold text-white block">
                  {s.value}
                </span>
                <span className="text-[11px] text-primary-300">{s.label}</span>
              </div>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};
