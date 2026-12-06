import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Code2, Plus, X, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface PostJobSkillsSelectorProps {
  skills: string[];
  setSkills: (v: string[]) => void;
}

export const PostJobSkillsSelector: React.FC<PostJobSkillsSelectorProps> = ({
  skills,
  setSkills,
}) => {
  const [skillInput, setSkillInput] = useState("");

  const popularSuggestions = [
    "Java",
    "Spring Boot",
    "PostgreSQL",
    "React",
    "TypeScript",
    "Node.js",
    "Docker",
    "Kubernetes",
    "AWS",
    "Redis",
    "Microservices",
    "REST APIs",
    "GraphQL",
    "Python",
    "Kafka",
    "Tailwind CSS",
  ];

  const handleAddSkill = (skillToAdd: string) => {
    const trimmed = skillToAdd.trim();
    if (!trimmed) return;

    if (skills.length >= 20) {
      toast.warning("Maximum Limit Reached", {
        description:
          "You can specify up to 20 primary skills for a job opening.",
      });
      return;
    }

    if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      toast.info("Skill Already Added");
      return;
    }

    setSkills([...skills, trimmed]);
    setSkillInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddSkill(skillInput);
    }
  };

  const handleRemoveSkill = (indexToRemove: number) => {
    setSkills(skills.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <Card className="p-6 bg-white border-slate-200/80 shadow-xs space-y-5">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center font-bold">
            <Code2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              3. Required Tech Stack & Skills
            </h3>
            <p className="text-xs text-slate-500">
              Add primary technical keywords used for AI candidate match
              scoring.
            </p>
          </div>
        </div>

        <span
          className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg ${
            skills.length >= 20
              ? "bg-rose-50 text-rose-600 border border-rose-200"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {skills.length} / 20 Skills
        </span>
      </div>

      {/* Input Bar */}
      <div className="space-y-4">
        <div className="flex gap-2">
          <Input
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a skill (e.g. Spring Boot, Docker, React) and press Enter"
            maxLength={60}
            className="h-11 text-sm font-medium rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
          />
          <Button
            type="button"
            onClick={() => handleAddSkill(skillInput)}
            disabled={!skillInput.trim() || skills.length >= 20}
            className="h-11 px-4 text-xs font-bold rounded-xl cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </Button>
        </div>

        {/* Selected Skills Chips */}
        {skills.length > 0 ? (
          <div className="flex items-center gap-2 flex-wrap min-h-[40px] p-3 rounded-xl bg-slate-50/70 border border-slate-200/80">
            {skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-primary-700 text-xs font-bold rounded-lg border border-primary-200/80 shadow-2xs group"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(idx)}
                  className="w-4 h-4 rounded-full hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer text-slate-400"
                  title={`Remove ${skill}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
            No skills added yet. Add at least 2-3 key competencies to improve
            candidate discovery.
          </div>
        )}

        {/* Popular Suggestions */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-primary-600" />
            <span>Popular Suggestions (Click to add):</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {popularSuggestions.map((item) => {
              const isAdded = skills.some(
                (s) => s.toLowerCase() === item.toLowerCase(),
              );
              return (
                <button
                  key={item}
                  type="button"
                  disabled={isAdded || skills.length >= 20}
                  onClick={() => handleAddSkill(item)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    isAdded
                      ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                      : "bg-white text-slate-600 border-slate-200 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50/40"
                  }`}
                >
                  {isAdded ? `✓ ${item}` : `+ ${item}`}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
};
