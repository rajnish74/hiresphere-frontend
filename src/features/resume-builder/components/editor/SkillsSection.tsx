import React, { useState } from "react";
import { X } from "lucide-react";

interface Props {
  skills: string[];
  onChange: (skills: string[]) => void;
}

export const SkillsSection: React.FC<Props> = ({ skills, onChange }) => {
  const [input, setInput] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setInput("");
      return;
    }
    onChange([...skills, trimmed]);
    setInput("");
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a technical skill (e.g. Spring Boot, Docker, PostgreSQL)"
        />
        <button
          type="submit"
          className="h-9 px-3.5 rounded-xl bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700 cursor-pointer shrink-0"
        >
          Add
        </button>
      </form>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1 rounded-lg bg-primary-50 border border-primary-200/70 px-2.5 py-1 text-xs font-semibold text-primary-800"
          >
            {skill}
            <button
              type="button"
              onClick={() => onChange(skills.filter((s) => s !== skill))}
              className="text-primary-500 hover:text-rose-600 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};
