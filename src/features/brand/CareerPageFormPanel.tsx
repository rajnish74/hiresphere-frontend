import React from "react";
import { Check } from "lucide-react";
import { CAREER_THEMES } from "./careerThemes";
import type { AccentColor } from "@/services/brandService";
import { EditableChipList } from "./EditableChipList";
import { HiringStepsEditor } from "./HiringStepsEditor";

const PERK_PRESETS = [
  "Remote-First",
  "Hybrid Work",
  "Health Insurance",
  "MacBook Pro Setup",
  "ESOPs / Equity",
  "Learning Stipend",
  "Flexible Hours",
  "Paid Parental Leave",
] as const;

const ACCENT_HEX: Record<string, string> = {
  indigo: "#4f46e5",
  emerald: "#10b981",
  violet: "#8b5cf6",
  rose: "#f43f5e",
  amber: "#f59e0b",
  slate: "#475569",
};

const toHex = (color: string) =>
  color.startsWith("#")
    ? color
    : (ACCENT_HEX[color.toLowerCase()] ?? "#4f46e5");

interface CareerPageFormPanelProps {
  slug: string;
  tagline: string;
  accentColor: AccentColor;
  cultureSummary: string;
  perks: string[];
  techStack: string[];
  hiringSteps: string[];
  published: boolean;
  onSlugChange: (v: string) => void;
  onTaglineChange: (v: string) => void;
  onAccentChange: (v: AccentColor) => void;
  onCultureChange: (v: string) => void;
  onPerksChange: (v: string[]) => void;
  onTechStackChange?: (v: string[]) => void;
  onTechChange?: (v: string[]) => void;
  onHiringStepsChange?: (v: string[]) => void;
  onStepsChange?: (v: string[]) => void;
  onPublishedChange: (v: boolean) => void;
}

export const CareerPageFormPanel: React.FC<CareerPageFormPanelProps> = ({
  slug,
  tagline,
  accentColor,
  cultureSummary,
  perks,
  techStack,
  hiringSteps,
  published,
  onSlugChange,
  onTaglineChange,
  onAccentChange,
  onCultureChange,
  onPerksChange,
  onTechStackChange,
  onTechChange,
  onHiringStepsChange,
  onStepsChange,
  onPublishedChange,
}) => {
  const themeKeys = Object.keys(CAREER_THEMES) as AccentColor[];
  const activeHex = toHex(accentColor);
  const handleTechChange = onTechStackChange ?? onTechChange ?? (() => {});
  const handleStepsChange = onHiringStepsChange ?? onStepsChange ?? (() => {});

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
      {/* URL Slug + Brand Accent */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Public URL Slug
          </label>
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/70 focus-within:border-indigo-500 focus-within:bg-white transition-colors overflow-hidden">
            <span className="pl-3 pr-1 text-xs font-mono text-slate-400 select-none">
              /careers/
            </span>
            <input
              type="text"
              value={slug}
              onChange={(e) =>
                onSlugChange(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, "-")
                    .replace(/-+/g, "-"),
                )
              }
              placeholder="acme-technologies"
              className="w-full py-2.5 pr-3 text-sm font-medium text-slate-900 bg-transparent focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Brand Accent Theme
          </label>
          <div className="flex items-center gap-2.5 pt-1">
            {themeKeys.map((key) => {
              const active = accentColor === key;
              return (
                <button
                  key={key}
                  type="button"
                  title={key}
                  onClick={() => onAccentChange(key)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    active
                      ? "ring-2 ring-offset-2 ring-slate-900 scale-105"
                      : "hover:scale-105 opacity-85 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: toHex(key) }}
                >
                  {active && (
                    <Check className="w-4 h-4 text-white stroke-[3]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hero Tagline */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-bold text-slate-700">
            Hero Tagline
          </label>
          <span className="text-[11px] text-slate-400">
            {tagline.length}/160
          </span>
        </div>
        <input
          type="text"
          maxLength={160}
          value={tagline}
          onChange={(e) => onTaglineChange(e.target.value)}
          placeholder="Building high-scale cloud systems with high engineering ownership"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Culture & Mission */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1.5">
          Culture &amp; Mission Story
        </label>
        <textarea
          rows={4}
          value={cultureSummary}
          onChange={(e) => onCultureChange(e.target.value)}
          placeholder="Share how your team ships, collaborates, and grows engineers..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-indigo-500 resize-y"
        />
      </div>

      <EditableChipList
        label="Perks & Benefits"
        items={perks}
        onChange={onPerksChange}
        presets={PERK_PRESETS}
        accentColor={activeHex}
        showClearAll
        placeholder="Add custom perk (e.g. Annual Tech Conference Budget)..."
      />

      <EditableChipList
        label="Engineering Tech Stack"
        items={techStack}
        onChange={handleTechChange}
        placeholder="e.g., Java 21, Spring Boot, React, PostgreSQL..."
      />

      <HiringStepsEditor
        steps={hiringSteps}
        onChange={handleStepsChange}
        accentColor={activeHex}
      />

      {/* Publish Toggle */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <div>
          <p className="text-sm font-bold text-slate-900">
            Publish Career Microsite
          </p>
          <p className="text-xs text-slate-500">
            Make this page publicly accessible at /careers/{slug || "your-slug"}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={published}
          onClick={() => onPublishedChange(!published)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
            published ? "bg-emerald-500" : "bg-slate-300"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
              published ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>
    </div>
  );
};
