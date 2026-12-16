import React, { useState } from "react";
import { Network, SlidersHorizontal } from "lucide-react";
import { SkillNodeExplorerPanel } from "./components/SkillNodeExplorerPanel";
import { SkillMatchSimulatorPanel } from "./components/SkillMatchSimulatorPanel";

export const SkillGraphPage: React.FC = () => {
  const [tab, setTab] = useState<"explore" | "simulate">("explore");

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
          <Network className="h-3.5 w-3.5" /> HireSphere Skill Ontology Engine
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
          Skill Graph & Transferable Match Intelligence
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
          Explore canonical engineering skills, aliases, and weighted
          relationships (IMPLIES, RELATED_TO, PREREQUISITE_OF) — or simulate how
          graph-aware matching beats naive ATS keyword filters.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("explore")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "explore"
                ? "bg-white text-slate-900"
                : "bg-white/10 text-slate-200 hover:bg-white/20"
            }`}
          >
            <Network className="h-3.5 w-3.5" /> Ontology Explorer
          </button>
          <button
            type="button"
            onClick={() => setTab("simulate")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "simulate"
                ? "bg-white text-slate-900"
                : "bg-white/10 text-slate-200 hover:bg-white/20"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Match Simulator
          </button>
        </div>
      </div>

      {tab === "explore" ? (
        <SkillNodeExplorerPanel />
      ) : (
        <SkillMatchSimulatorPanel />
      )}
    </div>
  );
};

export default SkillGraphPage;
