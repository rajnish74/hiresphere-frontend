import React, { useState } from "react";
import { Plus, X } from "lucide-react";

interface EditableChipListProps {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  presets?: readonly string[];
  accentColor?: string;
  showClearAll?: boolean;
}

export const EditableChipList: React.FC<EditableChipListProps> = ({
  label,
  items,
  onChange,
  placeholder,
  presets = [],
  accentColor,
  showClearAll = false,
}) => {
  const [input, setInput] = useState("");

  const addItem = (raw: string) => {
    const val = raw.trim();
    if (!val) return;
    if (!items.some((i) => i.toLowerCase() === val.toLowerCase())) {
      onChange([...items, val]);
    }
    setInput("");
  };

  const removeItem = (target: string) => {
    onChange(items.filter((i) => i.toLowerCase() !== target.toLowerCase()));
  };

  const remainingPresets = presets.filter(
    (preset) => !items.some((i) => i.toLowerCase() === preset.toLowerCase()),
  );

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700">
          {label} ({items.length})
        </label>
        {showClearAll && items.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[11px] font-semibold text-slate-400 hover:text-rose-600 cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          {items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white text-slate-800 border border-slate-200 shadow-2xs"
            >
              {accentColor && (
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
              )}
              {item}
              <button
                type="button"
                onClick={() => removeItem(item)}
                className="text-slate-400 hover:text-rose-600 cursor-pointer"
                aria-label={`Remove ${item}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      {remainingPresets.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {remainingPresets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => addItem(preset)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 border border-transparent hover:border-indigo-200 transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              {preset}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem(input);
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
        />
        <button
          type="button"
          onClick={() => addItem(input)}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
    </div>
  );
};
