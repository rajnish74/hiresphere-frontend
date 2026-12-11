import React from "react";

interface Props {
  content: string;
}

// Parses **bold** and `inline code` safely without dangerouslySetInnerHTML
function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-slate-200/80 px-1 py-0.5 font-mono text-[11px] text-indigo-700"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const CoachMarkdown: React.FC<Props> = ({ content }) => {
  const lines = content.split("\n");

  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-slate-800">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith("### ")) {
          return (
            <h4 key={idx} className="pt-2 text-xs font-bold text-slate-900">
              {renderInline(line.slice(4))}
            </h4>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h3 key={idx} className="pt-2 text-sm font-bold text-slate-900">
              {renderInline(line.slice(3))}
            </h3>
          );
        }
        if (/^[-*]\s+/.test(line)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span>{renderInline(line.replace(/^[-*]\s+/, ""))}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(line)) {
          const [, num, rest] = line.match(/^(\d+\.)\s+(.*)$/) ?? [];
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="shrink-0 font-semibold text-indigo-600">
                {num}
              </span>
              <span>{renderInline(rest ?? line)}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
};
