import React from "react";
import { ClassicTechTemplate } from "./templates/ClassicTechTemplate";
import { ModernCleanTemplate } from "./templates/ModernCleanTemplate";
import { CompactMinimalTemplate } from "./templates/CompactMinimalTemplate";
import type { ResumeData, ResumeTemplateId } from "../types";

interface Props {
  data: ResumeData;
  template: ResumeTemplateId;
  isScanning: boolean;
  scanStepLabel: string;
}

export const ResumePreviewSheet: React.FC<Props> = ({
  data,
  template,
  isScanning,
  scanStepLabel,
}) => {
  return (
    <div className="relative">
      <div
        id="resume-print-sheet"
        className="relative mx-auto w-full max-w-[760px] min-h-[960px] rounded-2xl border border-slate-200/90 bg-white p-8 sm:p-10 shadow-lg overflow-hidden"
      >
        {template === "classic" && <ClassicTechTemplate data={data} />}
        {template === "modern" && <ModernCleanTemplate data={data} />}
        {template === "compact" && <CompactMinimalTemplate data={data} />}

        {/* Sleek Emerald ATS Laser Scan Sweep */}
        {isScanning && (
          <div className="no-print pointer-events-none absolute inset-0 z-20 bg-emerald-950/5">
            <div className="ats-scan-beam absolute inset-x-0 h-28 bg-gradient-to-b from-emerald-500/0 via-emerald-400/25 to-emerald-500/0">
              <div className="absolute top-1/2 inset-x-0 h-[2px] bg-emerald-500 shadow-[0_0_14px_3px_rgba(16,185,129,0.75)]" />
            </div>
            <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-slate-900/90 px-4 py-1.5 text-[11px] font-semibold text-emerald-300 shadow-lg backdrop-blur-xs">
              ● {scanStepLabel}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
