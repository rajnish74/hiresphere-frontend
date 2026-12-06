import React, { useState } from "react";
import { BasicsSection } from "./editor/BasicsSection";
import { SkillsSection } from "./editor/SkillsSection";
import { ExperienceSection } from "./editor/ExperienceSection";
import { ProjectsSection } from "./editor/ProjectsSection";
import { EducationSection } from "./editor/EducationSection";
import type { ResumeData } from "../types";

interface Props {
  data: ResumeData;
  onChange: React.Dispatch<React.SetStateAction<ResumeData>>;
}

type EditorTab = "basics" | "skills" | "experience" | "projects" | "education";

const TABS: Array<{ key: EditorTab; label: string }> = [
  { key: "basics", label: "Basics" },
  { key: "skills", label: "Skills" },
  { key: "experience", label: "Experience" },
  { key: "projects", label: "Projects" },
  { key: "education", label: "Education" },
];

export const ResumeEditorPanel: React.FC<Props> = ({ data, onChange }) => {
  const [tab, setTab] = useState<EditorTab>("basics");

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-2xs">
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 bg-slate-50/70 p-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              tab === t.key
                ? "bg-slate-900 text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-200/60"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {tab === "basics" && <BasicsSection data={data} onChange={onChange} />}
        {tab === "skills" && (
          <SkillsSection
            skills={data.skills}
            onChange={(skills) => onChange((p) => ({ ...p, skills }))}
          />
        )}
        {tab === "experience" && (
          <ExperienceSection
            items={data.experience}
            onChange={(experience) => onChange((p) => ({ ...p, experience }))}
          />
        )}
        {tab === "projects" && (
          <ProjectsSection
            items={data.projects}
            onChange={(projects) => onChange((p) => ({ ...p, projects }))}
          />
        )}
        {tab === "education" && (
          <EducationSection
            items={data.education}
            onChange={(education) => onChange((p) => ({ ...p, education }))}
          />
        )}
      </div>
    </div>
  );
};
