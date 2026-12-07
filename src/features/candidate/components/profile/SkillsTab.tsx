import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  Sparkles,
  Plus,
  X,
  Loader2,
  Check,
  Wand2,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import {
  candidateService,
  type SuggestedResumeSkill,
} from "@/services/candidateService";
import { getErrorMessage } from "@/lib/errors";

interface SkillsTabProps {
  skills: string[];
  hasResume?: boolean;
  onAddSkill: (skill: string) => void;
  onAddSkillsBatch?: (newSkills: string[]) => Promise<void> | void;
  onRemoveSkill: (skill: string) => void;
}

export const SkillsTab: React.FC<SkillsTabProps> = ({
  skills,
  hasResume = false,
  onAddSkill,
  onAddSkillsBatch,
  onRemoveSkill,
}) => {
  const [inputVal, setInputVal] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestedResumeSkill[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [extractMeta, setExtractMeta] = useState<{
    resumeName: string;
    source: string;
  } | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputVal.trim();
    if (!cleaned) return;
    if (skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      toast.warning("Skill Already Added", {
        description: `"${cleaned}" is already in your skills list.`,
      });
      return;
    }
    onAddSkill(cleaned);
    setInputVal("");
  };

  const handleExtractFromResume = async () => {
    setIsExtracting(true);
    try {
      const res = await candidateService.extractResumeSkills();
      const list = res?.skills ?? [];
      setSuggestions(list);
      setExtractMeta({
        resumeName: res?.resumeName || "your resume",
        source: res?.source || "AI",
      });

      const existingKeys = new Set(skills.map((s) => s.toLowerCase()));
      const newOnes = list
        .filter(
          (item) =>
            !item.onProfile && !existingKeys.has(item.name.toLowerCase()),
        )
        .map((item) => item.name);

      setSelected(newOnes);

      if (list.length === 0) {
        toast.info("No new skills detected in your resume.");
      } else {
        toast.success(`Found ${list.length} skills from resume`, {
          description: `${newOnes.length} new skill(s) ready to add.`,
        });
      }
    } catch (err) {
      toast.error("Could not extract skills", {
        description: getErrorMessage(
          err,
          "Please upload a readable PDF resume first and try again.",
        ),
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const toggleSelection = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name],
    );
  };

  const handleApplySelected = async () => {
    if (selected.length === 0) return;
    if (onAddSkillsBatch) {
      await onAddSkillsBatch(selected);
    } else {
      const merged = Array.from(new Set([...skills, ...selected]));
      await candidateService.updateSkills(merged);
      selected.forEach((s) => onAddSkill(s));
    }
    toast.success(`Added ${selected.length} skill(s) to your profile`);
    setSelected([]);
    setSuggestions([]);
    setExtractMeta(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Core Technical Skills
            </h2>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-600" /> AI Matched
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Our AI matches these skills against job requirements to calculate
            your match score.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isExtracting}
          onClick={handleExtractFromResume}
          className="h-9 rounded-xl px-3.5 text-xs font-semibold cursor-pointer border-primary-200 text-primary-700 hover:bg-primary-50"
        >
          {isExtracting ? (
            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
          ) : (
            <Wand2 className="w-3.5 h-3.5 mr-1.5" />
          )}
          {isExtracting ? "Extracting..." : "Extract from Resume"}
        </Button>
      </div>

      {!hasResume && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-800">
          <FileText className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            Upload a PDF resume in the <strong>Resume &amp; Documents</strong>{" "}
            tab to auto-extract skills with AI.
          </span>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="rounded-2xl border border-primary-200/80 bg-primary-50/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-900">
                Suggested from {extractMeta?.resumeName} ({extractMeta?.source})
              </p>
              <p className="text-[11px] text-slate-500">
                Select the skills you want to add to your profile.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSuggestions([]);
                  setSelected([]);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2 py-1 cursor-pointer"
              >
                Dismiss
              </button>
              <Button
                type="button"
                size="sm"
                disabled={selected.length === 0}
                onClick={handleApplySelected}
                className="h-8 rounded-lg px-3 text-xs font-semibold cursor-pointer"
              >
                Add Selected ({selected.length})
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {suggestions.map((item) => {
              const alreadyOn =
                item.onProfile ||
                skills.some((s) => s.toLowerCase() === item.name.toLowerCase());
              const isChecked = selected.includes(item.name);

              return (
                <button
                  key={item.name}
                  type="button"
                  disabled={alreadyOn}
                  onClick={() => toggleSelection(item.name)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    alreadyOn
                      ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                      : isChecked
                        ? "bg-primary-600 text-white border-primary-600 cursor-pointer"
                        : "bg-white text-slate-700 border-slate-200 hover:border-primary-300 cursor-pointer"
                  }`}
                >
                  {(alreadyOn || isChecked) && <Check className="w-3 h-3" />}
                  <span>{item.name}</span>
                  {alreadyOn && (
                    <span className="text-[10px] opacity-75">(added)</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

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
          <Plus className="w-4 h-4 mr-1" /> Add Skill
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
                onClick={() => onRemoveSkill(skill)}
                className="w-4 h-4 rounded-full flex items-center justify-center text-primary-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
