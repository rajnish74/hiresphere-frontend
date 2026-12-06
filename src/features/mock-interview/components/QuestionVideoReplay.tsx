import React from "react";
import { Download, RotateCcw, Video } from "lucide-react";

interface QuestionVideoReplayProps {
  turnNumber: number;
  clipUrl: string;
  onClear?: () => void;
}

export const QuestionVideoReplay: React.FC<QuestionVideoReplayProps> = ({
  turnNumber,
  clipUrl,
  onClear,
}) => (
  <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
    <div className="flex items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
        <Video className="h-3.5 w-3.5 text-primary-600" />Q{turnNumber} Recorded
        Answer
      </span>
      <div className="flex items-center gap-1.5">
        <a
          href={clipUrl}
          download={`HireSphere-Mock-Q${turnNumber}.webm`}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-100"
        >
          <Download className="h-3 w-3" /> Save .webm
        </a>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 hover:text-red-600"
          >
            <RotateCcw className="h-3 w-3" /> Re-record
          </button>
        )}
      </div>
    </div>

    <video
      src={clipUrl}
      controls
      className="max-h-48 w-full rounded-lg bg-slate-900 object-contain"
    />
  </div>
);
