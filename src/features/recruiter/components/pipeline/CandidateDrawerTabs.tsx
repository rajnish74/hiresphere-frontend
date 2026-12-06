import React from "react";
import {
  Briefcase,
  Calendar,
  ClipboardCheck,
  Clock,
  MessageSquare,
  Sparkles,
  User,
} from "lucide-react";

export type CandidateDrawerTab =
  | "OVERVIEW"
  | "BACKGROUND"
  | "TIMELINE"
  | "AI_KIT"
  | "SCHEDULE"
  | "CHAT"
  | "SCORECARD";

const TABS: {
  id: CandidateDrawerTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "OVERVIEW", label: "Overview & Resume", icon: User },
  { id: "BACKGROUND", label: "Work & Education", icon: Briefcase },
  { id: "TIMELINE", label: "Timeline", icon: Clock },
  { id: "AI_KIT", label: "AI Kit", icon: Sparkles },
  { id: "SCHEDULE", label: "Schedule", icon: Calendar },
  { id: "CHAT", label: "Chat", icon: MessageSquare },
  { id: "SCORECARD", label: "Scorecard", icon: ClipboardCheck },
];

interface CandidateDrawerTabsProps {
  activeTab: CandidateDrawerTab;
  onChange: (tab: CandidateDrawerTab) => void;
}

export const CandidateDrawerTabs: React.FC<CandidateDrawerTabsProps> = ({
  activeTab,
  onChange,
}) => (
  <div className="flex flex-wrap items-center gap-1.5 px-5 py-3 border-b border-slate-100 bg-white">
    {TABS.map(({ id, label, icon: Icon }) => (
      <button
        key={id}
        type="button"
        onClick={() => onChange(id)}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
          activeTab === id
            ? "bg-slate-900 text-white shadow-xs"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        }`}
      >
        <Icon className="h-3.5 w-3.5" />
        {label}
      </button>
    ))}
  </div>
);
