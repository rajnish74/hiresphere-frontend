import React from "react";
import { ShieldCheck, Sparkles, Workflow } from "lucide-react";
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
      <style>{`
        @keyframes hsOrbFloat {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(-18px, 16px, 0) scale(1.06); }
        }
        @keyframes hsOrbFloatAlt {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(20px, -16px, 0) scale(1.08); }
        }
        @keyframes hsFadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Subtle dot-grid texture */}
      <div
        className="absolute inset-0 opacity-[0.12] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Ambient slowly floating glow orbs */}
      <div
        className="absolute -top-32 -right-32 w-[460px] h-[460px] bg-primary-500/25 rounded-full blur-[110px] pointer-events-none"
        style={{ animation: "hsOrbFloat 12s ease-in-out infinite" }}
      />
      <div
        className="absolute -bottom-24 -left-24 w-[420px] h-[420px] bg-violet-500/20 rounded-full blur-[100px] pointer-events-none"
        style={{ animation: "hsOrbFloatAlt 15s ease-in-out infinite" }}
      />

      {/* Live status pill */}
      <div
        className="relative z-10 flex items-center gap-2.5 bg-white/10 backdrop-blur-md border border-white/15 px-4 py-2 rounded-full w-fit shadow-lg"
        style={{ animation: "hsFadeUp 0.45s ease-out both" }}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
        </span>
        <span className="text-xs font-semibold tracking-wide text-primary-100">
          Direct hiring platform
        </span>
      </div>

      {/* Main copy + interactive cards */}
      <div className="relative z-10 space-y-8 max-w-lg my-auto">
        <div
          className="space-y-3"
          style={{ animation: "hsFadeUp 0.55s ease-out 0.08s both" }}
        >
          <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight">
            Connecting ambitious talent <br />
            <span className="bg-gradient-to-r from-white via-primary-100 to-violet-200 bg-clip-text text-transparent">
              with verified tech teams.
            </span>
          </h2>
          <p className="text-sm text-primary-200/80 leading-relaxed">
            Build one profile, apply directly to hiring teams, and follow the
            status of every application.
          </p>
        </div>

        <ul className="space-y-3.5">
          {POINTS.map(({ icon: Icon, title, text }, idx) => (
            <li
              key={title}
              style={{
                animation: `hsFadeUp 0.55s ease-out ${0.16 + idx * 0.09}s both`,
              }}
              className="group flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.09] hover:shadow-lg hover:shadow-black/20"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-primary-200 transition-transform duration-300 group-hover:scale-105 group-hover:bg-primary-500/30 group-hover:text-white">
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
        <div
          className="relative z-10 flex items-center justify-between pt-6 border-t border-white/10 text-xs text-primary-200"
          style={{ animation: "hsFadeUp 0.6s ease-out 0.42s both" }}
        >
          {stats.map((s, i) => (
            <React.Fragment key={s.label}>
              {i > 0 && <div className="h-8 w-px bg-white/10" />}
              <div className="transition-transform duration-200 hover:-translate-y-0.5">
                <span className="text-lg font-extrabold text-white block tabular-nums">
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
