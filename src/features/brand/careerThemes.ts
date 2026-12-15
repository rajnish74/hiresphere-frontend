import type { AccentColor } from "@/services/brandService";

export interface CareerTheme {
  id: AccentColor;
  label: string;
  swatch: string;
  heroBg: string;
  badge: string;
  button: string;
  stepCircle: string;
}

export const CAREER_THEMES: Record<AccentColor, CareerTheme> = {
  indigo: {
    id: "indigo",
    label: "Indigo",
    swatch: "bg-indigo-600",
    heroBg: "from-indigo-600 via-indigo-700 to-violet-700",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    button: "bg-indigo-600 hover:bg-indigo-700 text-white",
    stepCircle: "bg-indigo-600 text-white",
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    swatch: "bg-emerald-600",
    heroBg: "from-emerald-600 via-teal-700 to-emerald-800",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    button: "bg-emerald-600 hover:bg-emerald-700 text-white",
    stepCircle: "bg-emerald-600 text-white",
  },
  violet: {
    id: "violet",
    label: "Violet",
    swatch: "bg-violet-600",
    heroBg: "from-violet-600 via-purple-700 to-fuchsia-800",
    badge: "bg-violet-50 text-violet-700 border-violet-200",
    button: "bg-violet-600 hover:bg-violet-700 text-white",
    stepCircle: "bg-violet-600 text-white",
  },
  rose: {
    id: "rose",
    label: "Rose",
    swatch: "bg-rose-600",
    heroBg: "from-rose-600 via-pink-700 to-rose-800",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    button: "bg-rose-600 hover:bg-rose-700 text-white",
    stepCircle: "bg-rose-600 text-white",
  },
  amber: {
    id: "amber",
    label: "Amber",
    swatch: "bg-amber-600",
    heroBg: "from-amber-600 via-orange-600 to-amber-700",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    button: "bg-amber-600 hover:bg-amber-700 text-white",
    stepCircle: "bg-amber-600 text-white",
  },
  slate: {
    id: "slate",
    label: "Slate",
    swatch: "bg-slate-800",
    heroBg: "from-slate-800 via-slate-900 to-zinc-900",
    badge: "bg-slate-100 text-slate-800 border-slate-300",
    button: "bg-slate-900 hover:bg-slate-800 text-white",
    stepCircle: "bg-slate-900 text-white",
  },
};

export const PRESET_PERKS = [
  "Remote-First",
  "Hybrid Work",
  "Health Insurance",
  "MacBook Pro Setup",
  "ESOPs / Equity",
  "Learning Stipend",
  "Flexible Hours",
  "Paid Parental Leave",
];
