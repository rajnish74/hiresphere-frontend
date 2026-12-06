import React, { useState } from "react";
import { TrendingUp } from "lucide-react";
import type { DailyTrendPointDTO } from "@/types/recruiterAnalytics";

interface Props {
  points: DailyTrendPointDTO[];
  windowDays: number;
}

function shortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export const ApplicationsTrendChart: React.FC<Props> = ({
  points,
  windowDays,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 560;
  const height = 210;
  const padL = 32;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const maxVal = Math.max(4, ...points.map((p) => p.applications));
  const totalInWindow = points.reduce((acc, p) => acc + p.applications, 0);

  const coords = points.map((p, i) => {
    const x =
      points.length > 1
        ? padL + (i / (points.length - 1)) * chartW
        : padL + chartW / 2;
    const y = padT + chartH - (p.applications / maxVal) * chartH;
    return { x, y, ...p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + chartH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + chartH).toFixed(1)} Z`
      : "";

  const activePoint =
    hoveredIdx !== null ? coords[hoveredIdx] : coords[coords.length - 1];

  const yTicks = [0, Math.round(maxVal / 2), maxVal];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-primary-600" />
            Application Velocity ({windowDays}d)
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {totalInWindow} application{totalInWindow === 1 ? "" : "s"} received
            in the last {windowDays} days
          </p>
        </div>

        {activePoint && (
          <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-1.5 text-right">
            <p className="text-[10px] font-semibold text-slate-400">
              {shortDate(activePoint.date)}
            </p>
            <p className="text-xs font-extrabold text-primary-700">
              {activePoint.applications} applied
            </p>
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-52 select-none"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="recruiterAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--color-primary-600, #4f46e5)"
                stopOpacity="0.24"
              />
              <stop
                offset="100%"
                stopColor="var(--color-primary-600, #4f46e5)"
                stopOpacity="0.01"
              />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines + Y Labels */}
          {yTicks.map((tick) => {
            const y = padT + chartH - (tick / maxVal) * chartH;
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-medium"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Area + Line */}
          {areaPath && <path d={areaPath} fill="url(#recruiterAreaGrad)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="var(--color-primary-600, #4f46e5)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Hover Vertical Guide + Interactive Hit Points */}
          {coords.map((c, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <g
                key={c.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <line
                    x1={c.x}
                    y1={padT}
                    x2={c.x}
                    y2={padT + chartH}
                    stroke="#cbd5e1"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isHovered ? 5 : 3}
                  className={
                    isHovered
                      ? "fill-primary-600 stroke-white stroke-2"
                      : "fill-primary-500/80"
                  }
                />
                <rect
                  x={c.x - 10}
                  y={padT}
                  width={20}
                  height={chartH}
                  fill="transparent"
                />
              </g>
            );
          })}

          {/* X-axis Start / Mid / End Labels */}
          {coords.length >= 2 && (
            <>
              <text
                x={coords[0].x}
                y={height - 6}
                textAnchor="start"
                className="fill-slate-400 text-[10px]"
              >
                {shortDate(coords[0].date)}
              </text>
              <text
                x={coords[Math.floor(coords.length / 2)].x}
                y={height - 6}
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                {shortDate(coords[Math.floor(coords.length / 2)].date)}
              </text>
              <text
                x={coords[coords.length - 1].x}
                y={height - 6}
                textAnchor="end"
                className="fill-slate-400 text-[10px]"
              >
                {shortDate(coords[coords.length - 1].date)}
              </text>
            </>
          )}
        </svg>
      </div>
    </div>
  );
};
