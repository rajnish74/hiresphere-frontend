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

export const CompactMinimalTemplate: React.FC<Props> = ({ data }) => {
  const contactItems = [
    data.email,
    data.phone,
    data.location,
    data.githubUrl,
    data.linkedinUrl,
  ].filter(Boolean);

  return (
    <div className="font-sans text-slate-900 text-[10.5px] leading-[1.38] space-y-2.5">
      <header className="flex items-end justify-between border-b-2 border-slate-900 pb-2 gap-4">
        <div>
          <h1 className="text-[19px] font-extrabold tracking-tight">
            {data.fullName || "Your Name"}
          </h1>
          {data.headline && (
            <p className="text-[11px] font-medium text-slate-600">
              {data.headline}
            </p>
          )}
        </div>
        <div className="text-right text-[9.5px] text-slate-600 space-y-0.5">
          {contactItems.map((c, i) => (
            <p key={i}>{c}</p>
          ))}
        </div>
      </header>

      {data.summary.trim() && <p className="text-slate-700">{data.summary}</p>}

      {data.skills.length > 0 && (
        <section>
          <span className="font-bold uppercase text-[10px] tracking-wider text-slate-900">
            Skills:{" "}
          </span>
          <span className="text-slate-700">{data.skills.join(" · ")}</span>
        </section>
      )}

      {data.experience.length > 0 && (
        <section className="space-y-1.5">
          <h2 className="text-[10px] font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-2 py-0.5">
            Experience
          </h2>
          {data.experience.map((exp) => (
            <div key={exp.id}>
              <div className="flex justify-between font-bold">
                <span>
                  {exp.title} · {exp.company}
                </span>
                <span className="font-normal text-slate-500">
                  {[exp.startDate, exp.endDate].filter(Boolean).join(" – ")}
                </span>
              </div>
              <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                {splitBullets(exp.bullets).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {data.projects.length > 0 && (
        <section className="space-y-1.5">
          <h2 className="text-[10px] font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-2 py-0.5">
            Projects
          </h2>
          {data.projects.map((proj) => (
            <div key={proj.id}>
              <p className="font-bold">
                {proj.title}
                {proj.techStack && (
                  <span className="font-normal text-slate-500">
                    {" "}
                    ({proj.techStack})
                  </span>
                )}
              </p>
              <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                {splitBullets(proj.description).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {data.education.length > 0 && (
        <section className="space-y-1">
          <h2 className="text-[10px] font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-2 py-0.5">
            Education
          </h2>
          {data.education.map((ed) => (
            <div key={ed.id} className="flex justify-between">
              <span>
                <span className="font-bold">{ed.institution}</span> —{" "}
                {[ed.degree, ed.fieldOfStudy].filter(Boolean).join(" ")}
                {ed.grade ? ` (${ed.grade})` : ""}
              </span>
              <span className="text-slate-500">
                {[ed.startYear, ed.endYear].filter(Boolean).join(" – ")}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
