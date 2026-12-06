import React from "react";
import { Sparkles } from "lucide-react";

interface SkillMatchPillProps {
  percent: number | null | undefined;
  label?: string;
  size?: "xs" | "sm";
}

function toneFor(percent: number): string {
  if (percent >= 75) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (percent >= 50) {
    return "border-primary-200 bg-primary-50 text-primary-700";
  }
  if (percent >= 25) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  return "border-slate-200 bg-slate-50 text-slate-600";
}

export const SkillMatchPill: React.FC<SkillMatchPillProps> = ({
  percent,
  label = "skill match",
  size = "xs",
}) => {
  if (percent === null || percent === undefined) return null;

  const sizeClass =
    size === "sm"
      ? "px-2.5 py-1 text-[11px] gap-1.5"
      : "px-2 py-0.5 text-[10px] gap-1";

  return (
    <span
      title="Share of required skills that match your profile"
      className={`inline-flex items-center rounded-full border font-bold whitespace-nowrap ${toneFor(percent)} ${sizeClass}`}
    >
      <Sparkles className={size === "sm" ? "h-3 w-3" : "h-2.5 w-2.5"} />
      {percent}% {label}
    </span>
  );
};
