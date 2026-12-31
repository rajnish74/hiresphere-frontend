import { candidateService } from "@/services/candidateService";
import type { ParsedResumeProfile } from "@/services/resumeParserService";

export type AutoFillSectionKey =
  | "basic"
  | "skills"
  | "experience"
  | "education"
  | "projects";

export type AutoFillSelection = Record<AutoFillSectionKey, boolean>;

const clamp = (
  val: string | null | undefined,
  max: number,
): string | undefined => {
  const s = val?.trim();
  return s ? s.slice(0, max) : undefined;
};

const norm = (val: string | null | undefined): string =>
  (val ?? "").trim().toLowerCase().replace(/\s+/g, " ");

// Matches backend @Pattern(regexp = "^https?://\\S+$") and @Size(max = 255)
const safeHttpUrl = (val: string | null | undefined): string | undefined => {
  const s = val?.trim();
  if (!s || s.length > 255) return undefined;
  return /^https?:\/\/\S+$/.test(s) ? s : undefined;
};

const toIsoDate = (
  val: string | null | undefined,
  fallback?: string,
): string | undefined => {
  const s = val?.trim();
  if (!s) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}$/.test(s)) return `${s}-01`;
  if (/^\d{4}$/.test(s)) return `${s}-01-01`;
  return fallback;
};

const safeYear = (val: unknown): number | undefined => {
  if (val === null || val === undefined || val === "") return undefined;
  const match = String(val).match(/\b(19|20)\d{2}\b/);
  const yr = match ? Number(match[0]) : Number(val);
  return Number.isInteger(yr) && yr >= 1950 && yr <= 2100 ? yr : undefined;
};

export async function applyParsedProfile(
  parsed: ParsedResumeProfile,
  selected: AutoFillSelection,
): Promise<{ saved: number; skipped: number; failed: number }> {
  let saved = 0;
  let skipped = 0;
  let failed = 0;

  // Run each section independently so one failure never blocks the others
  const run = async (label: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
      saved++;
    } catch (err) {
      failed++;
      console.error(`[ResumeAutoFill] Failed to save ${label}:`, err);
    }
  };

  const currentRes = await candidateService.getProfile();
  const current = currentRes?.data ?? currentRes ?? {};

  // Build lookup sets from existing profile rows so re-applying is idempotent
  const existingExp = new Set<string>(
    (Array.isArray(current.experience) ? current.experience : []).map(
      (e: { company?: string; title?: string }) =>
        `${norm(e.company)}|${norm(e.title)}`,
    ),
  );
  const existingEdu = new Set<string>(
    (Array.isArray(current.education) ? current.education : []).map(
      (e: { institution?: string; degree?: string }) =>
        `${norm(e.institution)}|${norm(e.degree)}`,
    ),
  );
  const existingProj = new Set<string>(
    (Array.isArray(current.projects) ? current.projects : []).map(
      (p: { title?: string }) => norm(p.title),
    ),
  );

  if (selected.basic) {
    await run("basic info", () =>
      candidateService.updateProfile({
        headline: clamp(parsed.headline || current.headline, 150),
        summary: clamp(parsed.summary || current.summary, 3000),
        location: clamp(parsed.location || current.location, 100),
        linkedinUrl:
          safeHttpUrl(parsed.linkedinUrl) ?? safeHttpUrl(current.linkedinUrl),
        githubUrl:
          safeHttpUrl(parsed.githubUrl) ?? safeHttpUrl(current.githubUrl),
        portfolioUrl:
          safeHttpUrl(parsed.portfolioUrl) ?? safeHttpUrl(current.portfolioUrl),
        visibility: current.visibility || "PUBLIC",
        openToWork: current.openToWork ?? true,
      }),
    );
  }

  if (selected.skills && parsed.skills.length > 0) {
    const existing: string[] = Array.isArray(current.skills)
      ? current.skills
      : [];
    const seen = new Set<string>();
    const merged: string[] = [];
    for (const raw of [...existing, ...parsed.skills]) {
      const clean = clamp(raw, 60);
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(clean);
      if (merged.length === 30) break; // SkillsRequest @Size(max = 30)
    }
    if (merged.length > existing.length) {
      await run("skills", () => candidateService.updateSkills(merged));
    } else {
      skipped++;
    }
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  if (selected.experience) {
    for (const exp of parsed.experience) {
      const company = clamp(exp.company, 150);
      const title = clamp(exp.title, 100);
      if (!company || !title) continue;

      const key = `${norm(company)}|${norm(title)}`;
      if (existingExp.has(key)) {
        skipped++;
        continue;
      }
      existingExp.add(key);

      const startDate = toIsoDate(exp.startDate, todayIso)!;
      const rawEnd = toIsoDate(exp.endDate);
      const endDate = rawEnd && rawEnd >= startDate ? rawEnd : undefined;
      await run(`experience (${company})`, () =>
        candidateService.addExperience({
          company,
          title,
          location: clamp(exp.location, 100),
          startDate,
          endDate,
          description: clamp(exp.description, 2000),
        }),
      );
    }
  }

  const thisYear = new Date().getFullYear();
  if (selected.education) {
    for (const edu of parsed.education) {
      const institution = clamp(edu.institution, 150);
      const degree = clamp(edu.degree, 100);
      if (!institution || !degree) continue;

      const key = `${norm(institution)}|${norm(degree)}`;
      if (existingEdu.has(key)) {
        skipped++;
        continue;
      }
      existingEdu.add(key);

      const rawEnd = safeYear(edu.endYear);
      const startYear = safeYear(edu.startYear) ?? rawEnd ?? thisYear;
      const endYear = rawEnd && rawEnd >= startYear ? rawEnd : undefined;
      await run(`education (${institution})`, () =>
        candidateService.addEducation({
          institution,
          degree,
          fieldOfStudy: clamp(edu.fieldOfStudy, 100),
          startYear,
          endYear,
          grade: clamp(edu.grade, 30),
        }),
      );
    }
  }

  if (selected.projects) {
    for (const proj of parsed.projects) {
      const title = clamp(proj.title || (proj as { name?: string }).name, 120);
      if (!title) continue;

      const key = norm(title);
      if (existingProj.has(key)) {
        skipped++;
        continue;
      }
      existingProj.add(key);

      await run(`project (${title})`, () =>
        candidateService.addProject({
          title,
          description: clamp(proj.description, 2000),
          techStack: clamp(proj.techStack, 300),
          projectUrl: safeHttpUrl(proj.projectUrl),
          repoUrl: safeHttpUrl(proj.repoUrl),
        }),
      );
    }
  }

  return { saved, skipped, failed };
}
