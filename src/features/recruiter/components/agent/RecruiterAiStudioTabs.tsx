import React, { useState } from "react";
import { Bot, Sparkles } from "lucide-react";

import { HiringAgentWorkflowCard } from "./HiringAgentWorkflowCard";
import { RecruiterRagCopilotCard } from "../RecruiterRagCopilotCard";

type AiMode = "rag" | "agent";

export const RecruiterAiStudioTabs: React.FC = () => {
  const [mode, setMode] = useState<AiMode>("rag");

  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
        <button
          type="button"
          onClick={() => setMode("rag")}
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-all ${
            mode === "rag"
              ? "bg-white text-indigo-700 shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          AI RAG Copilot (Search &amp; Compare)
        </button>
        <button
          type="button"
          onClick={() => setMode("agent")}
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-all ${
            mode === "agent"
              ? "bg-white text-violet-700 shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Bot className="h-3.5 w-3.5" />
          Autonomous Hiring Agent (Shortlist &amp; Outreach)
        </button>
      </div>

      {mode === "rag" ? (
        <RecruiterRagCopilotCard />
      ) : (
        <HiringAgentWorkflowCard />
      )}
    </div>
  );
};
