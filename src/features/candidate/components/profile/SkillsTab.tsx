import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sparkles, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { ResumeAiSkillsCard } from "@/features/ai/components/ResumeAiSkillsCard";

interface SkillsTabProps {
  skills: string[];
  onAddSkill: (skill: string) => void;
  onRemoveSkill: (skill: string) => void;
  onAddSkills?: (skills: string[]) => Promise<void> | void;
  resumeName?: string | null;
  onGoToResume?: () => void;
}

export const SkillsTab: React.FC<SkillsTabProps> = ({
  skills,
  onAddSkill,
  onRemoveSkill,
  onAddSkills,
  resumeName,
  onGoToResume,
}) => {
  const [inputVal, setInputVal] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    if (!trimmed) return;

    const alreadyExists = skills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase(),
    );
    if (alreadyExists) {
      toast.warning("Skill Already Added", {
        description: `"${trimmed}" is already in your skills list.`,
      });
      return;
    }

    onAddSkill(trimmed);
    setInputVal("");
  };

  const handleRemove = (skill: string) => {
    onRemoveSkill(skill);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Core Technical Skills
          </h2>

          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-600" />
            AI Matched
          </span>
        </div>

        <p className="text-xs text-slate-500 mt-0.5">
          Our AI algorithm matches these skills against job requirements to
          calculate your match score.
        </p>
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Type a skill (e.g. Next.js, Redis, AWS, Docker) and click Add"
          className="flex-1 h-11 px-4 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />

        <Button
          type="submit"
          size="md"
          className="h-11 px-5 text-xs font-semibold rounded-xl cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Skill
        </Button>
      </form>

      <div className="pt-2">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Your Active Skills ({skills.length})
        </p>

        <div className="flex flex-wrap gap-2.5">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-primary-50 text-primary-700 border border-primary-200 shadow-2xs hover:border-primary-300 transition-colors"
            >
              <span>{skill}</span>

              <button
                type="button"
                onClick={() => handleRemove(skill)}
                className="w-4 h-4 rounded-full flex items-center justify-center text-primary-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        {onAddSkills && (
          <div className="pt-2 border-t border-slate-100">
            <ResumeAiSkillsCard
              existingSkills={skills}
              resumeName={resumeName}
              onAddSkills={onAddSkills}
              onGoToResume={onGoToResume}
            />
          </div>
        )}
      </div>
    </div>
  );
};
