import React from "react";
import type { ResumeData } from "../../types";

interface Props {
  data: ResumeData;
  onChange: React.Dispatch<React.SetStateAction<ResumeData>>;
}

const inputCls =
  "w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500";

export const BasicsSection: React.FC<Props> = ({ data, onChange }) => {
  const update = (patch: Partial<ResumeData>) =>
    onChange((prev) => ({ ...prev, ...patch }));

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          className={inputCls}
          value={data.fullName}
          onChange={(e) => update({ fullName: e.target.value })}
          placeholder="Full Name"
        />
        <input
          className={inputCls}
          value={data.headline}
          onChange={(e) => update({ headline: e.target.value })}
          placeholder="Role Headline (e.g. Java Backend Developer)"
        />
        <input
          className={inputCls}
          value={data.email}
          onChange={(e) => update({ email: e.target.value })}
          placeholder="Email"
        />
        <input
          className={inputCls}
          value={data.phone}
          onChange={(e) => update({ phone: e.target.value })}
          placeholder="Phone"
        />
        <input
          className={inputCls}
          value={data.location}
          onChange={(e) => update({ location: e.target.value })}
          placeholder="Location (e.g. Bengaluru, India)"
        />
        <input
          className={inputCls}
          value={data.githubUrl}
          onChange={(e) => update({ githubUrl: e.target.value })}
          placeholder="GitHub URL"
        />
        <input
          className={inputCls}
          value={data.linkedinUrl}
          onChange={(e) => update({ linkedinUrl: e.target.value })}
          placeholder="LinkedIn URL"
        />
        <input
          className={inputCls}
          value={data.portfolioUrl}
          onChange={(e) => update({ portfolioUrl: e.target.value })}
          placeholder="Portfolio URL"
        />
      </div>
      <textarea
        rows={3}
        value={data.summary}
        onChange={(e) => update({ summary: e.target.value })}
        placeholder="2–3 line professional summary highlighting core stack and measurable impact..."
        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
      />
    </div>
  );
};
