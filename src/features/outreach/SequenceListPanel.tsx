import React from "react";
import { Mail, Pause, Play, Trash2 } from "lucide-react";
import type { OutreachSequence } from "@/services/outreachService";

interface SequenceListPanelProps {
  sequences: OutreachSequence[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onToggleStatus: (seq: OutreachSequence) => void;
  onDelete: (id: number) => void;
}

export const SequenceListPanel: React.FC<SequenceListPanelProps> = ({
  sequences,
  selectedId,
  onSelect,
  onToggleStatus,
  onDelete,
}) => {
  if (sequences.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center space-y-2">
        <Mail className="w-7 h-7 text-slate-300 mx-auto" />
        <p className="text-sm font-bold text-slate-800">No sequences yet</p>
        <p className="text-xs text-slate-500">
          Create your first automated multi-step email drip campaign.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {sequences.map((seq) => {
        const selected = seq.id === selectedId;
        const isActive = seq.status === "ACTIVE";
        return (
          <div
            key={seq.id}
            onClick={() => onSelect(seq.id)}
            className={`rounded-2xl border p-4 transition-all cursor-pointer ${
              selected
                ? "border-indigo-500 bg-indigo-50/40 shadow-xs"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-slate-900 truncate">
                  {seq.name}
                </h3>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {seq.jobTitle} · {seq.steps.length} steps
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                  isActive
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {seq.status}
              </span>
            </div>

            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500">
              <div className="flex items-center gap-3 font-semibold">
                <span>{seq.enrolledCount} enrolled</span>
                <span>{seq.emailsSentCount} sent</span>
                <span className="text-emerald-700">
                  {seq.repliedCount} replied
                </span>
              </div>
              <div
                className="flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  title={isActive ? "Pause sequence" : "Resume sequence"}
                  onClick={() => onToggleStatus(seq)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  {isActive ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  title="Delete sequence"
                  onClick={() => onDelete(seq.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
