import React from "react";
import type { ResumeData } from "../../types";

interface Props {
  data: ResumeData;
}

function splitBullets(text: string): string[] {
  return text
    .split(/\n+/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export const ClassicTechTemplate: React.FC<Props> = ({ data }) => {
  const contactItems = [
    data.location,
    data.phone,
    data.email,
    data.linkedinUrl,
    data.githubUrl,
    data.portfolioUrl,
  ].filter(Boolean);

  return (
    <div className="font-serif text-slate-900 text-[11px] leading-[1.45] space-y-3.5">
      {/* Header */}
      <header className="text-center border-b border-slate-800 pb-2.5">
        <h1 className="text-[22px] font-bold tracking-tight text-slate-950">
          {data.fullName || "Your Name"}
        </h1>
        {data.headline && (
          <p className="text-xs font-medium text-slate-700 mt-0.5">
            {data.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <p className="text-[10px] text-slate-600 mt-1 flex flex-wrap justify-center gap-x-2 gap-y-0.5">
            {contactItems.join("  |  ")}
          </p>
        )}
      </header>

      {/* Summary */}
      {data.summary.trim() && (
        <section>
          <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-400 pb-0.5 mb-1.5">
            Summary
          </h2>
          <p className="text-slate-800">{data.summary}</p>
        </section>
      )}

      {/* Skills */}
      {data.skills.length > 0 && (
        <section>
          <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-400 pb-0.5 mb-1.5">
            Technical Skills
          </h2>
          <p className="text-slate-800">{data.skills.join(", ")}</p>
        </section>
      )}

      {/* Experience */}
      {data.experience.length > 0 && (
        <section>
          <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-400 pb-0.5 mb-1.5">
            Experience
          </h2>
          <div className="space-y-2.5">
            {data.experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-950">
                    {exp.title}
                    {exp.company ? ` — ${exp.company}` : ""}
                  </p>
                  <span className="text-[10px] text-slate-600 shrink-0">
                    {[exp.startDate, exp.endDate].filter(Boolean).join(" – ")}
                  </span>
                </div>
                {exp.location && (
                  <p className="text-[10px] italic text-slate-600">
                    {exp.location}
                  </p>
                )}
                <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-800">
                  {splitBullets(exp.bullets).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {data.projects.length > 0 && (
        <section>
          <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-400 pb-0.5 mb-1.5">
            Projects
          </h2>
          <div className="space-y-2">
            {data.projects.map((proj) => (
              <div key={proj.id}>
                <p className="font-bold text-slate-950">
                  {proj.title}
                  {proj.techStack && (
                    <span className="font-normal italic text-slate-600">
                      {" "}
                      | {proj.techStack}
                    </span>
                  )}
                </p>
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-800">
                  {splitBullets(proj.description).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {data.education.length > 0 && (
        <section>
          <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-400 pb-0.5 mb-1.5">
            Education
          </h2>
          <div className="space-y-1.5">
            {data.education.map((ed) => (
              <div
                key={ed.id}
                className="flex items-baseline justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-slate-950">{ed.institution}</p>
                  <p className="text-slate-700">
                    {[ed.degree, ed.fieldOfStudy].filter(Boolean).join(" in ")}
                    {ed.grade ? ` · ${ed.grade}` : ""}
                  </p>
                </div>
                <span className="text-[10px] text-slate-600 shrink-0">
                  {[ed.startYear, ed.endYear].filter(Boolean).join(" – ")}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
