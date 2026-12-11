import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { candidateService } from "@/services/candidateService";
import {
  resumeParserService,
  type ParsedResumeData,
} from "@/services/resumeParserService";
import { getErrorMessage } from "@/lib/errors";

// backend ExperienceRequest expects YYYY-MM-DD
function toIsoDate(val?: string): string | undefined {
  if (!val) return undefined;
  const clean = val.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
  if (/^\d{4}-\d{2}$/.test(clean)) return `${clean}-01`;
  if (/^\d{4}$/.test(clean)) return `${clean}-01-01`;
  return undefined;
}

export const ResumeAutoFillCard: React.FC = () => {
  const qc = useQueryClient();
  const [consent, setConsent] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [applying, setApplying] = useState(false);
  const [parsed, setParsed] = useState<ParsedResumeData | null>(null);

  const [applyBasic, setApplyBasic] = useState(true);
  const [applySkills, setApplySkills] = useState(true);
  const [applyExp, setApplyExp] = useState(true);
  const [applyEdu, setApplyEdu] = useState(true);
  const [applyProjects, setApplyProjects] = useState(true);

  const handleParse = async () => {
    if (!consent) return;
    setParsing(true);
    try {
      const data = await resumeParserService.parseResume();
      setParsed(data);
      toast.success("Resume parsed — review fields below before saving");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not parse resume"));
    } finally {
      setParsing(false);
    }
  };

  const handleApply = async () => {
    if (!parsed) return;
    setApplying(true);
    try {
      const profileRes = await candidateService.getProfile();
      const existing = profileRes?.data ?? profileRes ?? {};

      if (applyBasic) {
        await candidateService.updateProfile({
          headline: parsed.headline || existing.headline || "",
          summary: parsed.summary || existing.summary || "",
          location: parsed.location || existing.location || "",
          linkedinUrl: parsed.linkedinUrl || existing.linkedinUrl || undefined,
          githubUrl: parsed.githubUrl || existing.githubUrl || undefined,
          portfolioUrl: existing.portfolioUrl || undefined,
          visibility: existing.visibility || "PUBLIC",
          openToWork: existing.openToWork ?? true,
        });
      }

      if (applySkills && parsed.skills.length > 0) {
        // merge with existing skills instead of wiping them
        const prevSkills: string[] = Array.isArray(existing.skills)
          ? existing.skills.map((s: string | { name: string }) =>
              typeof s === "string" ? s : s.name,
            )
          : [];
        const merged = Array.from(new Set([...prevSkills, ...parsed.skills]));
        await candidateService.updateSkills(merged);
      }

      const tasks: Promise<unknown>[] = [];

      if (applyExp) {
        for (const exp of parsed.experiences) {
          const startDate = toIsoDate(exp.startDate);
          if (!exp.company || !exp.title || !startDate) continue;
          tasks.push(
            candidateService.addExperience({
              company: exp.company,
              title: exp.title,
              location: exp.location || undefined,
              startDate,
              endDate: toIsoDate(exp.endDate),
              description: exp.description || undefined,
            }),
          );
        }
      }

      if (applyEdu) {
        for (const edu of parsed.educations) {
          if (!edu.institution || !edu.degree || !edu.startYear) continue;
          tasks.push(
            candidateService.addEducation({
              institution: edu.institution,
              degree: edu.degree,
              fieldOfStudy: edu.fieldOfStudy || undefined,
              startYear: edu.startYear,
              endYear: edu.endYear || undefined,
            }),
          );
        }
      }

      if (applyProjects) {
        for (const proj of parsed.projects) {
          if (!proj.name) continue;
          tasks.push(
            candidateService.addProject({
              title: proj.name,
              description: proj.description || undefined,
              techStack: proj.techStack || undefined,
              projectUrl: proj.projectUrl?.startsWith("http")
                ? proj.projectUrl
                : undefined,
            }),
          );
        }
      }

      await Promise.allSettled(tasks);
      await qc.invalidateQueries({ queryKey: ["candidate"] });
      toast.success("Profile auto-filled from your resume!");
      setParsed(null);
    } catch (err) {
      toast.error(
        getErrorMessage(err, "Some profile fields could not be saved"),
      );
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-primary-100 bg-primary-50/30 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-primary-600" />
            AI Resume Auto-Fill
          </h3>
          <p className="text-xs text-slate-600">
            Extract your headline, bio, skills, experience, education &amp;
            projects from your PDF. Nothing is saved until you review and
            confirm.
          </p>
        </div>
      </div>

      {!parsed ? (
        <div className="space-y-3">
          <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              I allow HireSphere AI to parse my uploaded resume PDF (contact PII
              is redacted before AI analysis).
            </span>
          </label>

          <Button
            type="button"
            size="sm"
            disabled={!consent || parsing}
            onClick={() => void handleParse()}
            className="gap-2"
          >
            {parsing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {parsing ? "Parsing resume..." : "Parse Resume for Auto-Fill"}
          </Button>
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Parsed {parsed.fileName} ({parsed.piiRedactedCount} PII item(s)
              redacted)
            </span>
            <button
              type="button"
              onClick={() => setParsed(null)}
              className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Discard
            </button>
          </div>

          <div className="space-y-2.5 text-xs text-slate-700">
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={applyBasic}
                onChange={(e) => setApplyBasic(e.target.checked)}
                className="mt-0.5"
              />
              <div>
                <p className="font-bold text-slate-900">Basic Info</p>
                <p className="text-slate-500">
                  {parsed.headline || "No headline"}{" "}
                  {parsed.location ? `· ${parsed.location}` : ""}
                </p>
              </div>
            </label>

            {parsed.skills.length > 0 && (
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={applySkills}
                  onChange={(e) => setApplySkills(e.target.checked)}
                  className="mt-0.5"
                />
                <div>
                  <p className="font-bold text-slate-900">
                    Skills ({parsed.skills.length})
                  </p>
                  <p className="text-slate-500">
                    {parsed.skills.slice(0, 10).join(", ")}
                    {parsed.skills.length > 10 ? "…" : ""}
                  </p>
                </div>
              </label>
            )}

            {parsed.experiences.length > 0 && (
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={applyExp}
                  onChange={(e) => setApplyExp(e.target.checked)}
                  className="mt-0.5"
                />
                <div>
                  <p className="font-bold text-slate-900">
                    Experience ({parsed.experiences.length})
                  </p>
                  <p className="text-slate-500">
                    {parsed.experiences
                      .map((e) => `${e.title} @ ${e.company}`)
                      .join(" · ")}
                  </p>
                </div>
              </label>
            )}

            {parsed.educations.length > 0 && (
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={applyEdu}
                  onChange={(e) => setApplyEdu(e.target.checked)}
                  className="mt-0.5"
                />
                <div>
                  <p className="font-bold text-slate-900">
                    Education ({parsed.educations.length})
                  </p>
                  <p className="text-slate-500">
                    {parsed.educations
                      .map((e) => `${e.degree} — ${e.institution}`)
                      .join(" · ")}
                  </p>
                </div>
              </label>
            )}

            {parsed.projects.length > 0 && (
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={applyProjects}
                  onChange={(e) => setApplyProjects(e.target.checked)}
                  className="mt-0.5"
                />
                <div>
                  <p className="font-bold text-slate-900">
                    Projects ({parsed.projects.length})
                  </p>
                  <p className="text-slate-500">
                    {parsed.projects.map((p) => p.name).join(" · ")}
                  </p>
                </div>
              </label>
            )}
          </div>

          <Button
            type="button"
            size="sm"
            disabled={applying}
            onClick={() => void handleApply()}
            className="gap-2"
          >
            {applying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {applying ? "Saving to profile..." : "Apply Selected to Profile"}
          </Button>
        </div>
      )}
    </div>
  );
};
