import React, { useState } from "react";
import { Code2, Copy, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { CodeRunBar } from "./CodeRunBar";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python 3" },
  { value: "java", label: "Java 21" },
];

const STARTER_CODE: Record<string, string> = {
  javascript: `// JavaScript (Sandboxed Web Worker)\nfunction twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    if (map.has(target - nums[i])) return [map.get(target - nums[i]), i];\n    map.set(nums[i], i);\n  }\n}\nconsole.log(twoSum([2, 7, 11, 15], 9));`,
  python: `# Python 3 (Self-Hosted Sandbox)\ndef two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n\nprint(two_sum([2, 7, 11, 15], 9))`,
  java: `// Java 21 (Self-Hosted Sandbox)\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from HireSphere Java 21!");\n    }\n}`,
};

interface LiveCodePadProps {
  code: string;
  onChange: (code: string) => void;
}

export const LiveCodePad: React.FC<LiveCodePadProps> = ({ code, onChange }) => {
  const [language, setLanguage] = useState("javascript");

  const isDefaultOrTemplate = (val: string) => {
    const trimmed = val.trim();
    return (
      !trimmed ||
      trimmed.startsWith("// Collaborative Interview Scratchpad") ||
      Object.values(STARTER_CODE).some((tpl) => tpl.trim() === trimmed)
    );
  };

  const handleLangChange = (nextLang: string) => {
    setLanguage(nextLang);
    if (isDefaultOrTemplate(code)) {
      onChange(STARTER_CODE[nextLang] ?? "");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-700 bg-slate-950/70 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-primary-400" />
          <span className="text-xs font-bold text-slate-200">
            Live Collaborative Code Pad
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            value={language}
            onChange={(e) => handleLangChange(e.target.value)}
            className="h-7 cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs font-semibold text-slate-200 outline-none focus:border-primary-500"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onChange(STARTER_CODE[language] ?? "")}
            title="Load starter template for selected language"
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 text-[11px] font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" /> Template
          </button>

          <button
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(code);
              toast.success("Code copied");
            }}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 text-[11px] font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <Copy className="h-3 w-3" /> Copy
          </button>
        </div>
      </div>

      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        placeholder="Write code here — synced live with your interview peer..."
        className="min-h-0 flex-1 resize-none bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 outline-none"
      />

      <CodeRunBar language={language} code={code} />
    </div>
  );
};
