import type { ResumeData, TargetJobRef } from "../types";

export interface AtsPillar {
  label: string;
  score: number;
  max: number;
}

export interface AtsCheckResult {
  overallScore: number;
  grade: "Strong" | "Good" | "Needs Work";
  wordCount: number;
  pillars: AtsPillar[];
  fixes: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  targetJobTitle: string | null;
}

const ACTION_VERBS = [
  "built",
  "designed",
  "developed",
  "engineered",
  "implemented",
  "optimized",
  "reduced",
  "improved",
  "architected",
  "led",
  "launched",
  "automated",
  "migrated",
  "scaled",
  "integrated",
  "created",
  "delivered",
  "refactored",
];

function collectResumeText(data: ResumeData): string {
  return [
    data.fullName,
    data.headline,
    data.summary,
    data.skills.join(" "),
    ...data.experience.map((e) => `${e.title} ${e.company} ${e.bullets}`),
    ...data.projects.map((p) => `${p.title} ${p.techStack} ${p.description}`),
    ...data.education.map(
      (ed) => `${ed.institution} ${ed.degree} ${ed.fieldOfStudy}`,
    ),
  ]
    .join(" ")
    .trim();
}

export function evaluateAtsScore(
  data: ResumeData,
  targetJob: TargetJobRef | null,
): AtsCheckResult {
  const fullText = collectResumeText(data);
  const lower = fullText.toLowerCase();
  const words = fullText ? fullText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const fixes: string[] = [];

  // 1. Contact & Links (15 pts)
  let contactScore = 0;
  if (data.email.trim()) contactScore += 5;
  else fixes.push("Add your email address (+5 pts).");
  if (data.phone.trim() || data.location.trim()) contactScore += 5;
  else fixes.push("Add your phone number or city/location (+5 pts).");
  if (
    data.githubUrl.trim() ||
    data.linkedinUrl.trim() ||
    data.portfolioUrl.trim()
  ) {
    contactScore += 5;
  } else {
    fixes.push(
      "Add at least one profile link (GitHub, LinkedIn, or Portfolio) (+5 pts).",
    );
  }

  // 2. Headline & Summary (15 pts)
  let summaryScore = 0;
  if (data.headline.trim().length >= 4) summaryScore += 5;
  else fixes.push("Add a focused role headline under your name (+5 pts).");
  const summaryWords = data.summary.trim().split(/\s+/).filter(Boolean).length;
  if (summaryWords >= 18 && summaryWords <= 80) {
    summaryScore += 10;
  } else if (summaryWords > 0) {
    summaryScore += 5;
    fixes.push(
      "Keep your summary crisp (20–65 words) highlighting core skills and impact (+5 pts).",
    );
  } else {
    fixes.push("Write a 2–3 line professional summary (+10 pts).");
  }

  // 3. Skills Density (20 pts)
  let skillsScore = 0;
  if (data.skills.length >= 6 && data.skills.length <= 20) {
    skillsScore = 20;
  } else if (data.skills.length >= 3) {
    skillsScore = 12;
    fixes.push(
      "List 6–15 focused technical skills so ATS filters pick up your stack (+8 pts).",
    );
  } else if (data.skills.length > 0) {
    skillsScore = 6;
    fixes.push("Add more core technical skills (aim for 6+) (+14 pts).");
  } else {
    fixes.push("Add a Skills section with your core technologies (+20 pts).");
  }

  // 4. Experience & Projects Impact (35 pts)
  let impactScore = 0;
  const contentBlocks = [
    ...data.experience.map((e) => e.bullets),
    ...data.projects.map((p) => p.description),
  ].join("\n");
  const contentLower = contentBlocks.toLowerCase();

  if (data.experience.length > 0 || data.projects.length > 0) {
    impactScore += 12;
  } else {
    fixes.push(
      "Add at least 1 work experience or technical project (+12 pts).",
    );
  }

  const verbHits = ACTION_VERBS.filter((v) =>
    new RegExp(`\\b${v}\\b`, "i").test(contentLower),
  ).length;
  if (verbHits >= 3) impactScore += 11;
  else if (verbHits >= 1) {
    impactScore += 6;
    fixes.push(
      "Start bullet points with strong action verbs like Built, Optimized, Reduced, Designed (+5 pts).",
    );
  } else {
    fixes.push(
      "Use strong action verbs (Built, Engineered, Optimized) in your bullets (+11 pts).",
    );
  }

  const metricMatches =
    contentBlocks.match(/\b\d+(\.\d+)?(%|x|\+|k|m|ms|s)\b/gi) ?? [];
  if (metricMatches.length >= 2) impactScore += 12;
  else if (metricMatches.length === 1) {
    impactScore += 6;
    fixes.push(
      "Add 1 more quantified result (e.g. 'reduced latency by 35%' or '10k+ users') (+6 pts).",
    );
  } else {
    fixes.push(
      "Quantify at least 2 achievements with numbers/percentages (e.g. 30%, 2x, 5k+) (+12 pts).",
    );
  }

  // 5. Education & 1-Page Balance (15 pts)
  let structureScore = 0;
  if (data.education.length > 0) structureScore += 8;
  else fixes.push("Add your education details (+8 pts).");
  if (wordCount >= 180 && wordCount <= 750) structureScore += 7;
  else if (wordCount > 0) {
    structureScore += 3;
    fixes.push(
      wordCount < 180
        ? "Resume is a bit sparse — expand project/experience bullets to 200+ words (+4 pts)."
        : "Resume is dense — tighten bullets to keep it cleanly within 1 page (+4 pts).",
    );
  }

  const baseScore =
    contactScore + summaryScore + skillsScore + impactScore + structureScore;

  // Optional Job-Targeted Keyword Matching
  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  if (targetJob && targetJob.skills.length > 0) {
    const resumeSkillKeys = new Set(
      data.skills.map((s) => s.trim().toLowerCase()),
    );
    for (const skill of targetJob.skills) {
      const key = skill.trim().toLowerCase();
      if (resumeSkillKeys.has(key) || lower.includes(key)) {
        matchedKeywords.push(skill);
      } else {
        missingKeywords.push(skill);
      }
    }
  }

  let overallScore = baseScore;
  const pillars: AtsPillar[] = [
    { label: "Contact & Links", score: contactScore, max: 15 },
    { label: "Summary & Role", score: summaryScore, max: 15 },
    { label: "Skills Coverage", score: skillsScore, max: 20 },
    { label: "Impact & Metrics", score: impactScore, max: 35 },
    { label: "Education & Balance", score: structureScore, max: 15 },
  ];

  if (targetJob && targetJob.skills.length > 0) {
    const jobRatio = matchedKeywords.length / targetJob.skills.length;
    const jobScore = Math.round(jobRatio * 100);
    overallScore = Math.round(jobScore * 0.6 + baseScore * 0.4);
    if (missingKeywords.length > 0) {
      fixes.unshift(
        `Add missing job keywords (${missingKeywords.slice(0, 4).join(", ")}) if you know them to boost match for ${targetJob.title}.`,
      );
    }
  }

  const grade: AtsCheckResult["grade"] =
    overallScore >= 80 ? "Strong" : overallScore >= 55 ? "Good" : "Needs Work";

  return {
    overallScore,
    grade,
    wordCount,
    pillars,
    fixes: fixes.slice(0, 5),
    matchedKeywords,
    missingKeywords,
    targetJobTitle: targetJob
      ? `${targetJob.title} · ${targetJob.companyName}`
      : null,
  };
}
