import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { publicService } from "@/services/publicService";
import type { PublicCompanyProfile } from "@/services/publicService";
import { jobService } from "@/services/jobService";
import { brandService } from "@/services/brandService";
import { JobCard } from "@/components/job/JobCard";
import {
  Building2,
  MapPin,
  Globe,
  Briefcase,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Users,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import type { JobItem } from "../jobs/types";

export const CompanyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [company, setCompany] = useState<PublicCompanyProfile | null>(null);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [careerSlug, setCareerSlug] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCompanyData = async () => {
      setIsLoading(true);
      try {
        const compRes = await publicService.getCompanyProfile(id || 1);
        if (compRes?.data) {
          setCompany(compRes.data);
        } else {
          setCompany({
            id: Number(id) || 1,
            name: "Mailtest Technologies",
            industry: "Developer Tools • SaaS",
            description:
              "A developer-first engineering team building reliable email testing microservices and modern APIs trusted by over 10,000+ developer teams worldwide. We value high ownership, clean code, and transparent compensation.",
            location: "Bengaluru, Karnataka (HSR Layout)",
            website: "https://www.mailtest.com",
            openJobs: 2,
          });
        }

        // Check if company has a published branded career page
        try {
          const slugRes = await brandService.getCompanyCareerSlug(
            Number(id) || 1,
          );
          const resolvedSlug =
            typeof slugRes === "string"
              ? slugRes
              : ((slugRes as { slug?: string | null } | null)?.slug ?? null);
          setCareerSlug(resolvedSlug);
        } catch {
          setCareerSlug(null);
        }

        try {
          const jobsRes = await jobService.searchJobs({ size: 10 });
          if (jobsRes?.data?.content) {
            const rawJobs = jobsRes.data.content;
            const mapped: JobItem[] = rawJobs
              .filter(
                (j: any) =>
                  !id ||
                  j.companyId === Number(id) ||
                  (compRes?.data?.name &&
                    j.companyName?.toLowerCase() ===
                      compRes.data.name.toLowerCase()),
              )
              .map((item: any) => ({
                id: item.id,
                title: item.title,
                company: item.companyName || "Verified Company",
                location: item.location || "Remote",
                logo: (item.companyName || "C").substring(0, 2).toUpperCase(),
                logoBg: "bg-primary-600",
                isVerified: true,
                jobType: item.jobType?.replace("_", " ") || "Full time",
                workMode: item.workMode || "Hybrid",
                experience: `${item.minExperienceYears || 0} to ${item.maxExperienceYears || 2} yrs`,
                salary: item.salaryMin
                  ? `₹${item.salaryMin / 100000}L - ₹${item.salaryMax / 100000}L`
                  : "Competitive CTC",
                postedTime: "Recently",
                matchScore: 92,
                skills: item.skills || ["Java", "Spring Boot"],
                isSaved: false,
              }));

            setJobs(mapped.length > 0 ? mapped : []);
          }
        } catch {
          // Ignore
        }
      } catch {
        setCompany({
          id: Number(id) || 1,
          name: "Verified Technology Employer",
          industry: "Cloud & Software Services",
          description:
            "An active hiring partner on HireSphere providing direct application channels for software engineers with verified transparent packages.",
          location: "India",
          website: "https://hiresphere.io",
          openJobs: 1,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompanyData();
  }, [id]);

  const handleSaveToggle = async (jobId: number) => {
    const target = jobs.find((j) => j.id === jobId);
    const nextSavedState = !target?.isSaved;

    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, isSaved: nextSavedState } : j)),
    );

    try {
      if (nextSavedState) {
        await jobService.saveJob(jobId);
        toast.success("Job Saved to Bookmarks!");
      } else {
        await jobService.removeSavedJob(jobId);
        toast.info("Job Removed from Bookmarks");
      }
    } catch {
      // Catch
    }
  };

  const getCompanyInitials = (name: string) => {
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="p-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
        <p className="text-xs text-slate-400 font-semibold">
          Loading company details from database...
        </p>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="p-16 text-center space-y-4">
        <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
        <h3 className="text-base font-bold text-slate-800">
          Company Not Found
        </h3>
        <Button onClick={() => navigate("/companies")}>
          Back to Companies
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <button
          onClick={() => navigate("/companies")}
          className="hover:text-primary-600 flex items-center gap-1 font-semibold text-slate-600 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Companies
        </button>
        <span>/</span>
        <span className="font-bold text-slate-800 truncate">
          {company.name}
        </span>
      </div>

      {/* Top Profile Card */}
      <Card className="p-6 sm:p-8 space-y-6 shadow-xs bg-white border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-primary-600 to-violet-600 text-white font-black text-xl sm:text-2xl flex items-center justify-center shrink-0 shadow-md">
              {getCompanyInitials(company.name)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  {company.name}
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Verified Employer
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {company.industry || "Technology Company"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {careerSlug && (
              <button
                type="button"
                onClick={() => navigate(`/careers/${careerSlug}`)}
                className="inline-flex items-center gap-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Branded Career Page &amp; Reviews</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {company.website && (
              <a
                href={
                  company.website.startsWith("http")
                    ? company.website
                    : `https://${company.website}`
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs font-bold text-primary-600 hover:text-primary-700 bg-primary-50/70 hover:bg-primary-100/70 px-4 py-2.5 rounded-xl border border-primary-200 transition-colors cursor-pointer w-fit"
              >
                <Globe className="w-4 h-4" />
                <span>Visit Official Website</span>
                <ArrowRight className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-primary-600" /> Headquarters
            </span>
            <p className="text-xs sm:text-sm font-bold text-slate-800">
              {company.location || "Bengaluru, India"}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-primary-600" /> Company Size
            </span>
            <p className="text-xs sm:text-sm font-bold text-slate-800">
              50 - 250 Employees
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-primary-600" /> Active Jobs
            </span>
            <p className="text-xs sm:text-sm font-bold text-primary-600">
              {company.openJobs || jobs.length || 1} Open Roles
            </p>
          </div>
        </div>
      </Card>

      {/* About Company Narrative */}
      <Card className="p-6 sm:p-8 space-y-4 shadow-xs bg-white border-slate-200">
        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-primary-600" />
          About {company.name}
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed font-normal whitespace-pre-line">
          {company.description ||
            `${company.name} is a verified tech employer hiring software engineers directly on HireSphere with transparent compensation and zero third-party agency filters.`}
        </p>
      </Card>

      {/* Live Open Roles List */}
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Open Positions at {company.name}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Apply directly to the hiring team with your verified HireSphere
            profile.
          </p>
        </div>

        {jobs.length > 0 ? (
          <div className="space-y-4">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} onSaveToggle={handleSaveToggle} />
            ))}
          </div>
        ) : (
          <Card className="p-10 text-center space-y-3 bg-white border-slate-200">
            <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">
              No active openings posted right now
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Check back soon or explore other engineering openings on our main
              jobs board.
            </p>
            <Button
              size="sm"
              onClick={() => navigate("/jobs")}
              className="mt-2 text-xs font-semibold"
            >
              Browse All Jobs
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};
