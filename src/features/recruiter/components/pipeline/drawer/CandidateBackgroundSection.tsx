import React from "react";
import {
  GraduationCap,
  Briefcase,
  Code2,
  FolderGit2,
  ExternalLink,
} from "lucide-react";
import type {
  CandidateProfileView,
  EducationItem,
  ExperienceItem,
  ProjectItem,
} from "../../../types";

interface CandidateBackgroundSectionProps {
  profile: CandidateProfileView | null;
}

export const CandidateBackgroundSection: React.FC<
  CandidateBackgroundSectionProps
> = ({ profile }) => {
  if (!profile) {
    return (
      <div className="p-8 text-center text-xs text-slate-400">
        Candidate has not populated an extended public profile yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Verified Technical Skills */}
      {profile.skills && profile.skills.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Technical Skills</span>
          </h4>
          <div className="flex items-center gap-1.5 flex-wrap">
            {profile.skills.map((skill, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 border border-primary-100 text-xs font-semibold"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 2. Work Experience History */}
      {profile.experience && profile.experience.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            <span>Work Experience</span>
          </h4>
          <div className="space-y-2.5">
            {profile.experience.map((exp: ExperienceItem, idx: number) => (
              <div
                key={exp.id ?? idx}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-white space-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <h5 className="text-xs font-bold text-slate-900">
                    {exp.title}
                  </h5>
                  <span className="text-[10px] text-slate-400 font-medium shrink-0">
                    {exp.startDate || ""} -{" "}
                    {exp.current ? "Present" : exp.endDate || "Present"}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-primary-600">
                  {exp.company || exp.companyName}
                </p>
                {exp.description && (
                  <p className="text-xs text-slate-600 leading-relaxed pt-1">
                    {exp.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Education History */}
      {profile.education && profile.education.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
            <span>Education</span>
          </h4>
          <div className="space-y-2.5">
            {profile.education.map((edu: EducationItem, idx: number) => (
              <div
                key={edu.id ?? idx}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-white space-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <h5 className="text-xs font-bold text-slate-900">
                    {edu.degree}
                    {edu.fieldOfStudy ? ` • ${edu.fieldOfStudy}` : ""}
                  </h5>
                  <span className="text-[10px] text-slate-400 font-medium shrink-0">
                    {edu.startYear ?? ""} - {edu.endYear ?? "Present"}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-600">
                  {edu.institution}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Key Projects */}
      {profile.projects && profile.projects.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <FolderGit2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Key Projects</span>
          </h4>
          <div className="space-y-2.5">
            {profile.projects.map((proj: ProjectItem, idx: number) => (
              <div
                key={proj.id ?? idx}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-white space-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <h5 className="text-xs font-bold text-slate-900">
                    {proj.title}
                  </h5>
                  {proj.projectUrl && (
                    <a
                      href={proj.projectUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-primary-600 font-semibold hover:underline inline-flex items-center gap-0.5"
                    >
                      <span>Live</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                {proj.techStack && (
                  <p className="text-[11px] font-mono text-slate-500">
                    {proj.techStack}
                  </p>
                )}
                {proj.description && (
                  <p className="text-xs text-slate-600 leading-relaxed pt-1">
                    {proj.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
