import React from "react";

interface Props {
  text: string;
}

const renderInline = (line: string): React.ReactNode[] => {
  const tokens = line.split(/(\*\*.*?\*\*|\[Applicant #\d+\])/g);
  return tokens.map((tok, idx) => {
    if (!tok) return null;
    if (tok.startsWith("[Applicant #") && tok.endsWith("]")) {
      return (
        <span
          key={idx}
          className="mx-0.5 inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-indigo-700"
        >
          {tok.slice(1, -1)}
        </span>
      );
    }
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {renderInline(tok.slice(2, -2))}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{tok}</React.Fragment>;
  });
};

export const RagMarkdownAnswer: React.FC<Props> = ({ text }) => {
  const lines = text.split(/\r?\n/);

  return (
    <div className="space-y-2 text-xs leading-relaxed text-slate-700">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line || /^-{3,}$/.test(line)) return null;

        if (line.startsWith("### ") || line.startsWith("## ")) {
          const title = line.replace(/^#{2,3}\s+/, "");
          return (
            <h4
              key={idx}
              className="pt-2 text-xs font-extrabold text-slate-900 first:pt-0"
            >
              {renderInline(title)}
            </h4>
          );
        }

        if (/^(\*|-|•)\s+/.test(line)) {
          const item = line.replace(/^(\*|-|•)\s+/, "");
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <p className="flex-1">{renderInline(item)}</p>
            </div>
          );
        }

        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
};
