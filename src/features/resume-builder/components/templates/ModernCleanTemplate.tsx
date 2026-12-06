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

export const ModernCleanTemplate: React.FC<Props> = ({ data }) => {
  const contactItems = [
    data.email,
    data.phone,
    data.location,
    data.linkedinUrl,
    data.githubUrl,
    data.portfolioUrl,
  ].filter(Boolean);

  return (
    <div className="font-sans text-slate-800 text-[11px] leading-[1.5] space-y-4">
      <header className="border-l-4 border-primary-600 pl-4 py-0.5">
        <h1 className="text-[22px] font-extrabold tracking-tight text-slate-900">
          {data.fullName || "Your Name"}
        </h1>
        {data.headline && (
          <p className="text-xs font-semibold text-primary-700 mt-0.5">
            {data.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <p className="text-[10px] text-slate-500 mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
            {contactItems.map((item, i) => (
              <span key={i}>{item}</span>
            ))}
          </p>
        )}
      </header>

      {data.summary.trim() && (
        <section>
          <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-primary-700 mb-1">
            Profile
          </h2>
          <p className="text-slate-700">{data.summary}</p>
        </section>
      )}

      {data.skills.length > 0 && (
        <section>
          <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-primary-700 mb-1.5">
            Core Skills
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {data.skills.map((s) => (
              <span
                key={s}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-800"
              >
                {s}
              </span>
            ))}
          </div>
        </section>
      )}

      {data.experience.length > 0 && (
        <section>
          <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-primary-700 mb-2">
            Work Experience
          </h2>
          <div className="space-y-3">
            {data.experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">
                    {exp.title}{" "}
                    {exp.company && (
                      <span className="font-semibold text-slate-500">
                        · {exp.company}
                      </span>
                    )}
                  </p>
                  <span className="text-[10px] font-medium text-slate-500 shrink-0">
                    {[exp.startDate, exp.endDate].filter(Boolean).join(" – ")}
                  </span>
                </div>
                <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-700">
                  {splitBullets(exp.bullets).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.projects.length > 0 && (
        <section>
          <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-primary-700 mb-2">
            Key Projects
          </h2>
          <div className="space-y-2.5">
            {data.projects.map((proj) => (
              <div key={proj.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">{proj.title}</p>
                  {proj.techStack && (
                    <span className="text-[10px] font-medium text-primary-700">
                      {proj.techStack}
                    </span>
                  )}
                </div>
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                  {splitBullets(proj.description).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section>
          <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-primary-700 mb-1.5">
            Education
          </h2>
          <div className="space-y-1.5">
            {data.education.map((ed) => (
              <div
                key={ed.id}
                className="flex items-baseline justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-slate-900">{ed.institution}</p>
                  <p className="text-slate-600">
                    {[ed.degree, ed.fieldOfStudy].filter(Boolean).join(" · ")}
                    {ed.grade ? ` · ${ed.grade}` : ""}
                  </p>
                </div>
                <span className="text-[10px] font-medium text-slate-500 shrink-0">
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
