import React from "react";
import { X } from "lucide-react";

export interface FilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

/** Removable chips for every active filter, so users see (and undo) what narrows the list. */
export const ActiveFilterChips: React.FC<{
  chips: FilterChip[];
  onClearAll: () => void;
}> = ({ chips, onClearAll }) => {
  if (chips.length === 0) return null;

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      aria-label="Active filters"
    >
      {chips.map((c) => (
        <span
          key={c.key}
          className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 py-1 pl-3 pr-1.5 text-xs font-semibold text-primary-700"
        >
          {c.label}
          <button
            type="button"
            onClick={c.onRemove}
            aria-label={`Remove filter: ${c.label}`}
            className="cursor-pointer rounded-full p-0.5 text-primary-500 transition-colors hover:bg-primary-100 hover:text-primary-800"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      {chips.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="cursor-pointer px-1 text-xs font-semibold text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline"
        >
          Clear all
        </button>
      )}
    </div>
  );
};
