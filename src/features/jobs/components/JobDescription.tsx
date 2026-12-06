import React, { useMemo } from "react";
import { parseDescription } from "../utils/description";

/** "**bold**" -> <strong>. Everything else stays plain text (no HTML injection). */
function renderInline(text: string): React.ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-bold text-slate-900">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  );
}

// The page already has an "About the role" heading, so a template heading that
// says the same thing would show up twice.
const DUPLICATE_FIRST = /^about( the)? (role|job)$/i;

/** Renders the employer's text as headings, paragraphs and bullet lists. */
export const JobDescription: React.FC<{
  text?: string;
  hideLeadingAbout?: boolean;
}> = ({ text, hideLeadingAbout = true }) => {
  const blocks = useMemo(() => {
    if (!text?.trim()) return [];
    const parsed = parseDescription(text);
    const first = parsed[0];
    return hideLeadingAbout &&
      first?.type === "h" &&
      DUPLICATE_FIRST.test(first.text.trim())
      ? parsed.slice(1)
      : parsed;
  }, [text, hideLeadingAbout]);

  if (blocks.length === 0) {
    return (
      <p className="text-sm italic text-slate-400">
        The employer has not added a detailed description yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {blocks.map((b, i) => {
        if (b.type === "h") {
          return (
            <h3
              key={i}
              className="flex items-center gap-2 pt-3 text-sm font-bold text-slate-900"
            >
              <span
                className="h-4 w-1 rounded-full bg-primary-600"
                aria-hidden="true"
              />
              {b.text}
            </h3>
          );
        }
        if (b.type === "ul") {
          return (
            <ul key={i} className="space-y-2">
              {b.items.map((item, j) => (
                <li
                  key={j}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-sm leading-relaxed text-slate-700">
            {renderInline(b.text)}
          </p>
        );
      })}
    </div>
  );
};
