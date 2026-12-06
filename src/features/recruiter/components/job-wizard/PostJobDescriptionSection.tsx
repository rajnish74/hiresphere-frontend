import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Eye, FileText, Pencil, Wand2 } from "lucide-react";
import { JobDescription } from "@/features/jobs/components/JobDescription";
import { AiJdAssistantPanel } from "./AiJdAssistantPanel";

interface PostJobDescriptionSectionProps {
  description: string;
  setDescription: (v: string) => void;
  title?: string;
  skills?: string[];
  minExperienceYears?: number;
  workMode?: string;
  location?: string;
}

const TEMPLATE = `About the Role:
We are seeking a talented engineer to join our high-performing product engineering team. You will lead the architecture, development, and scaling of core backend microservices handling high transaction volumes.

Key Responsibilities:
- Design, build, and maintain efficient, reusable, and reliable backend services and RESTful APIs.
- Collaborate with frontend engineers, product managers, and UX designers to deliver end-to-end features.
- Ensure optimal application performance, latency, scalability, and automated test coverage.
- Participate in code reviews, engineering RFCs, and mentoring junior engineers.

Requirements & Qualifications:
- 3+ years of professional software engineering experience with Java / Spring Boot or equivalent.
- Strong proficiency in relational databases (PostgreSQL/MySQL) and query optimization.
- Familiarity with cloud infrastructure (AWS/GCP), Docker, and containerized deployment pipelines.
- Excellent communication skills and a passion for engineering excellence.

What We Offer:
- Competitive compensation with transparent salary bands and performance bonuses.
- Comprehensive health and wellness insurance for you and your dependents.
- Flexible work arrangements (Hybrid/Remote) and home-office equipment stipend.
- Annual learning & development allowance for books, conferences, and certifications.`;

export const PostJobDescriptionSection: React.FC<
  PostJobDescriptionSectionProps
> = ({
  description,
  setDescription,
  title,
  skills,
  minExperienceYears,
  workMode,
  location,
}) => {
  const [preview, setPreview] = useState(false);
  const isTooShort =
    description.trim().length > 0 && description.trim().length < 20;

  const appendSection = (heading: string, bullet: string) => {
    const toAppend = `\n\n${heading}:\n- ${bullet}\n- `;
    setDescription(description ? `${description}${toAppend}` : toAppend.trim());
  };

  const tabClass = (active: boolean) =>
    `inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors ${
      active
        ? "bg-white text-primary-700 shadow-xs"
        : "text-slate-500 hover:text-slate-800"
    }`;

  return (
    <Card className="space-y-4 border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 font-bold text-amber-600">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              4. Job Description & Expectations
            </h3>
            <p className="text-xs text-slate-500">
              Outline day-to-day responsibilities, qualifications, and company
              culture.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Write / Preview: shows the recruiter exactly what candidates will see */}
          <div
            role="tablist"
            className="inline-flex rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!preview}
              onClick={() => setPreview(false)}
              className={tabClass(!preview)}
            >
              <Pencil className="h-3 w-3" /> Write
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={preview}
              onClick={() => setPreview(true)}
              className={tabClass(preview)}
            >
              <Eye className="h-3 w-3" /> Preview
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDescription(TEMPLATE)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1.5 text-[11px] font-bold text-primary-700 transition-colors hover:bg-primary-100/70"
          >
            <Wand2 className="h-3 w-3 text-primary-600" />
            <span>Insert Standard Template</span>
          </button>
        </div>
      </div>

      <AiJdAssistantPanel
        title={title ?? ""}
        skills={skills ?? []}
        minExperienceYears={minExperienceYears ?? 0}
        workMode={workMode ?? "REMOTE"}
        location={location ?? ""}
        description={description}
        setDescription={setDescription}
      />

      <div className="space-y-3">
        {preview ? (
          <div className="min-h-[20rem] rounded-xl border border-slate-200 bg-slate-50/60 p-5">
            {description.trim() ? (
              <JobDescription text={description} hideLeadingAbout={false} />
            ) : (
              <p className="text-sm italic text-slate-400">
                Nothing to preview yet. Write a description first.
              </p>
            )}
          </div>
        ) : (
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={14}
            maxLength={10000}
            aria-label="Job description"
            placeholder="Describe the opportunity, key challenges, technical stack, day-to-day responsibilities, and team values..."
            className={`w-full resize-y rounded-xl border p-4 text-xs font-normal leading-relaxed transition-all sm:text-sm ${
              isTooShort
                ? "border-rose-300 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                : "border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
            }`}
            required
          />
        )}

        {/* Formatting help: this is how structure is created, since the backend stores one text field */}
        <p className="text-[11px] leading-relaxed text-slate-400">
          <span className="font-semibold text-slate-500">Formatting tips:</span>{" "}
          end a line with <code className="rounded bg-slate-100 px-1">:</code>{" "}
          to make a heading, start lines with{" "}
          <code className="rounded bg-slate-100 px-1">-</code> for bullet
          points, and wrap words in{" "}
          <code className="rounded bg-slate-100 px-1">**double stars**</code>{" "}
          for bold.
        </p>

        <div className="flex flex-col justify-between gap-2 pt-1 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-slate-400">
              Quick add section:
            </span>
            {[
              [
                "Key Responsibilities",
                "Lead architecture and design of core services",
                "+ Responsibilities",
              ],
              [
                "Requirements",
                "Strong analytical and problem-solving skills",
                "+ Requirements",
              ],
              [
                "Perks & Benefits",
                "Health insurance and flexible work hours",
                "+ Benefits",
              ],
            ].map(([heading, bullet, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setPreview(false);
                  appendSection(heading, bullet);
                }}
                className="cursor-pointer rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600 hover:bg-slate-100"
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {isTooShort && (
              <span className="text-[11px] font-semibold text-rose-500">
                Must be at least 20 characters
              </span>
            )}
            <span
              className={`font-mono text-xs font-medium ${description.length > 9500 ? "font-bold text-amber-600" : "text-slate-400"}`}
            >
              {description.length} / 10,000
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};
