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

const DeviceIcon: React.FC<{ type: string }> = ({ type }) => {
  if (type === "MOBILE")
    return <Smartphone className="h-4 w-4 text-indigo-600" />;
  if (type === "TABLET") return <Tablet className="h-4 w-4 text-violet-600" />;
  return <Monitor className="h-4 w-4 text-slate-600" />;
};

export const FunnelAndBreakdown: React.FC<Props> = ({
  funnel,
  topPages,
  devices,
}) => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
    {/* Conversion Funnel */}
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
      <h3 className="text-sm font-bold text-slate-900">
        Conversion Funnel (30d)
      </h3>
      <div className="space-y-3">
        {funnel.map((step) => (
          <div key={step.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{step.label}</span>
              <span className="font-bold text-slate-900">
                {step.visitors} ({step.conversionPct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{
                  width: `${Math.max(step.visitors > 0 ? 4 : 0, step.conversionPct)}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* Top Pages */}
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
      <h3 className="text-sm font-bold text-slate-900">Top Visited Pages</h3>
      {topPages.length === 0 ? (
        <p className="text-xs text-slate-500">No page views recorded yet.</p>
      ) : (
        <div className="divide-y divide-slate-100 text-xs">
          {topPages.map((pg) => (
            <div
              key={pg.path}
              className="flex items-center justify-between py-2 gap-2"
            >
              <span className="truncate font-mono text-[11px] font-semibold text-slate-700">
                {pg.path}
              </span>
              <span className="shrink-0 text-slate-500">
                <strong className="text-slate-900">{pg.views}</strong> views ·{" "}
                {pg.uniqueVisitors} uniq
              </span>
            </div>
          ))}
        </div>
      )}
    </section>

    {/* Device Split */}
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
      <h3 className="text-sm font-bold text-slate-900">Device Breakdown</h3>
      {devices.length === 0 ? (
        <p className="text-xs text-slate-500">No device data recorded yet.</p>
      ) : (
        <div className="space-y-3">
          {devices.map((d) => (
            <div key={d.deviceType} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                  <DeviceIcon type={d.deviceType} />
                  {d.deviceType}
                </span>
                <span className="font-bold text-slate-900">
                  {d.percentage}% ({d.visitors})
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${d.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  </div>
);
