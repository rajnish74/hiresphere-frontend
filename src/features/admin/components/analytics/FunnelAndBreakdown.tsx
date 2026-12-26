import React from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import type {
  DeviceShareDto,
  FunnelStepDto,
  TopPageRowDto,
} from "@/services/analyticsService";

interface Props {
  funnel: FunnelStepDto[];
  topPages: TopPageRowDto[];
  devices: DeviceShareDto[];
}

const FUNNEL_COLORS = [
  { bar: "bg-indigo-500", badge: "bg-indigo-50 text-indigo-700" },
  { bar: "bg-sky-500", badge: "bg-sky-50 text-sky-700" },
  { bar: "bg-violet-500", badge: "bg-violet-50 text-violet-700" },
  { bar: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700" },
];

const getDeviceMeta = (type: string) => {
  if (type === "MOBILE") {
    return {
      icon: <Smartphone className="h-3.5 w-3.5 text-emerald-600" />,
      box: "bg-emerald-50",
      bar: "bg-emerald-500",
      badge: "bg-emerald-50 text-emerald-700",
    };
  }
  if (type === "TABLET") {
    return {
      icon: <Tablet className="h-3.5 w-3.5 text-amber-600" />,
      box: "bg-amber-50",
      bar: "bg-amber-500",
      badge: "bg-amber-50 text-amber-700",
    };
  }
  return {
    icon: <Monitor className="h-3.5 w-3.5 text-indigo-600" />,
    box: "bg-indigo-50",
    bar: "bg-indigo-500",
    badge: "bg-indigo-50 text-indigo-700",
  };
};

export const FunnelAndBreakdown: React.FC<Props> = ({
  funnel,
  topPages,
  devices,
}) => {
  const maxViews = Math.max(1, ...topPages.map((p) => p.views));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Conversion Funnel */}
      <section className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h3 className="text-sm font-extrabold text-slate-900">
          Conversion Funnel (30d)
        </h3>
        <div className="space-y-3">
          {funnel.map((step, idx) => {
            const tone = FUNNEL_COLORS[idx % FUNNEL_COLORS.length];
            return (
              <div key={step.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700">
                    {step.label}
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${tone.badge}`}
                  >
                    {step.visitors} ({step.conversionPct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${tone.bar}`}
                    style={{
                      width: `${Math.max(step.visitors > 0 ? 5 : 0, step.conversionPct)}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Top Visited Pages (Vercel / Plausible style heat bars) */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h3 className="text-sm font-extrabold text-slate-900">
          Top Visited Pages
        </h3>
        {topPages.length === 0 ? (
          <p className="text-xs text-slate-500">No page views recorded yet.</p>
        ) : (
          <div className="space-y-1.5 text-xs">
            {topPages.map((pg, idx) => {
              const pct = Math.round((pg.views / maxViews) * 100);
              return (
                <div
                  key={pg.path}
                  className="relative overflow-hidden rounded-lg border border-slate-100 px-2.5 py-2"
                >
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 bg-indigo-50/80"
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="rounded bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-600 shadow-2xs">
                        #{idx + 1}
                      </span>
                      <span className="truncate font-mono text-[11px] font-semibold text-slate-800">
                        {pg.path}
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-500">
                      <strong className="text-slate-900">{pg.views}</strong>{" "}
                      views · {pg.uniqueVisitors} uniq
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Device Split */}
      <section className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h3 className="text-sm font-extrabold text-slate-900">
          Device Breakdown
        </h3>
        {devices.length === 0 ? (
          <p className="text-xs text-slate-500">No device data recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {devices.map((d) => {
              const meta = getDeviceMeta(d.deviceType);
              return (
                <div key={d.deviceType} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-bold text-slate-700">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-lg ${meta.box}`}
                      >
                        {meta.icon}
                      </span>
                      {d.deviceType}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${meta.badge}`}
                    >
                      {d.percentage}% ({d.visitors})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${meta.bar}`}
                      style={{ width: `${d.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
