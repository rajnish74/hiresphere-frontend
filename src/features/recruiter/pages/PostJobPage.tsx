import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { PostJobBasicInfoSection } from "../components/job-wizard/PostJobBasicInfoSection";
import { PostJobSalarySection } from "../components/job-wizard/PostJobSalarySection";
import { PostJobSkillsSelector } from "../components/job-wizard/PostJobSkillsSelector";
import { PostJobDescriptionSection } from "../components/job-wizard/PostJobDescriptionSection";
import { recruiterService } from "@/services/recruiterService";
import { ArrowLeft, Save, Rocket, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type {
  JobRequest,
  JobType,
  WorkMode,
  SalaryPeriod,
  JobResponse,
} from "../types";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";

export const PostJobPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { id } = useParams<{ id?: string }>();
  const isEditMode = Boolean(id);

  // Form State (100% Clean Defaults for New Postings)
  const [title, setTitle] = useState("");
  const [jobType, setJobType] = useState<JobType>("FULL_TIME");
  const [workMode, setWorkMode] = useState<WorkMode>("REMOTE");
  const [location, setLocation] = useState("");
  const [openings, setOpenings] = useState(1);
  const [minExp, setMinExp] = useState(0); // Default to 0 (Fresher/Any)
  const [maxExp, setMaxExp] = useState<number | undefined>(undefined); // No upper cap
  const [salaryMin, setSalaryMin] = useState<number | undefined>(undefined); // Empty / Optional
  const [salaryMax, setSalaryMax] = useState<number | undefined>(undefined); // Empty / Optional
  const [salaryPeriod, setSalaryPeriod] = useState<SalaryPeriod>("YEAR");
  const [skills, setSkills] = useState<string[]>([]); // Clean empty skills
  const [description, setDescription] = useState("");

  const [isLoadingDetails, setIsLoadingDetails] = useState(isEditMode);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [existingJob, setExistingJob] = useState<JobResponse | null>(null);

  // Fetch job for edit mode
  useEffect(() => {
    if (id) {
      const fetchJob = async () => {
        setIsLoadingDetails(true);
        try {
          const res = await recruiterService.getJobDetail(id);
          if (res?.data) {
            const data: JobResponse = res.data;
            setExistingJob(data);
            setTitle(data.title || "");
            setJobType((data.jobType as JobType) || "FULL_TIME");
            setWorkMode((data.workMode as WorkMode) || "REMOTE");
            setLocation(data.location || "");
            setOpenings(data.openings || 1);
            setMinExp(data.minExperienceYears ?? 0);
            setMaxExp(data.maxExperienceYears ?? undefined);
            setSalaryMin(data.salaryMin ?? undefined);
            setSalaryMax(data.salaryMax ?? undefined);
            setSalaryPeriod(data.salaryPeriod || "YEAR");
            setSkills(data.skills || []);
            setDescription(data.description || "");
          }
        } catch {
          toast.error("Failed to load job details");
          navigate("/recruiter/jobs");
        } finally {
          setIsLoadingDetails(false);
        }
      };
      fetchJob();
    }
  }, [id, navigate]);

  const validateForm = (): boolean => {
    if (!title.trim()) {
      toast.error("Job Title is required", {
        description: "Please enter a descriptive role title.",
      });
      return false;
    }

    if (!description.trim() || description.trim().length < 20) {
      toast.error("Job Description is too short", {
        description:
          "Please provide at least 20 characters describing the role.",
      });
      return false;
    }

    if (minExp < 0) {
      toast.error("Invalid experience requirement");
      return false;
    }

    if (maxExp !== undefined && maxExp < minExp) {
      toast.error("Maximum experience cannot be lower than minimum experience");
      return false;
    }

    if (
      salaryMin !== undefined &&
      salaryMax !== undefined &&
      salaryMax < salaryMin
    ) {
      toast.error("Maximum salary cannot be less than minimum salary");
      return false;
    }

    return true;
  };

  const buildPayload = (): JobRequest => {
    const hasSalary =
      (salaryMin !== undefined && salaryMin > 0) ||
      (salaryMax !== undefined && salaryMax > 0);
    return {
      title: title.trim(),
      description: description.trim(),
      location: location.trim() || undefined,
      jobType,
      workMode,
      minExperienceYears: minExp || 0,
      maxExperienceYears:
        maxExp !== undefined && maxExp > 0 ? maxExp : undefined,
      salaryMin:
        salaryMin !== undefined && salaryMin > 0 ? salaryMin : undefined,
      salaryMax:
        salaryMax !== undefined && salaryMax > 0 ? salaryMax : undefined,
      salaryPeriod: hasSalary ? salaryPeriod : undefined,
      openings: openings || 1,
      skills: skills || [],
    };
  };

  // Save as Draft
  // Save as Draft
  const handleSaveDraft = async () => {
    if (!validateForm()) return;

    setIsSavingDraft(true);
    try {
      const payload = buildPayload();
      if (isEditMode && id) {
        await recruiterService.updateJob(id, payload);
        toast.success("Job Opening Updated", {
          description: "Changes have been saved successfully.",
        });
      } else {
        await recruiterService.createJob(payload);
        toast.success("Opening Saved as Draft", {
          description: "You can publish it whenever your hiring team is ready.",
        });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.jobs.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.public.stats });
      window.dispatchEvent(new CustomEvent("hiresphere:realtime-sync"));
      navigate("/recruiter/jobs");
    } catch (err: any) {
      toast.error("Failed to save opening", {
        description:
          err.response?.data?.message || "Please check the form fields.",
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Publish Live
  const handlePublishLive = async () => {
    if (!validateForm()) return;

    setIsPublishing(true);
    try {
      const payload = buildPayload();
      let targetJobId: number | string;

      if (isEditMode && id) {
        const updateRes = await recruiterService.updateJob(id, payload);
        targetJobId = updateRes.data?.id || id;
      } else {
        const createRes = await recruiterService.createJob(payload);
        targetJobId = createRes.data?.id;
      }

      if (targetJobId) {
        await recruiterService.publishJob(targetJobId);
        toast.success("Opening Published Live! 🚀", {
          description:
            "The role is now active and visible to all candidates on HireSphere.",
        });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.jobs.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.public.stats });
      window.dispatchEvent(new CustomEvent("hiresphere:realtime-sync"));
      navigate("/recruiter/jobs");
    } catch (err: any) {
      toast.error("Could not publish live", {
        description:
          err.response?.data?.message ||
          "Please verify your company profile status before publishing.",
      });
    } finally {
      setIsPublishing(false);
    }
  };

  if (isLoadingDetails) {
    return (
      <div className="p-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
        <p className="text-xs text-slate-400 font-semibold">
          Loading opening data...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24">
      {/* 1. Sticky Top Navigation & Action Header */}
      {/* 1. Sticky Top Navigation & Action Header */}
      <div className="sticky -top-4 sm:-top-6 lg:-top-8 -mt-4 sm:-mt-6 lg:-mt-8 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 lg:pt-8 pb-3.5 bg-surface-50 z-20 border-b border-slate-200/80 shadow-2xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/recruiter/jobs"
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors shadow-2xs"
            title="Back to Openings"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                {isEditMode ? "Edit Job Opening" : "Create New Job Opening"}
              </h1>
              {existingJob && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    existingJob.status === "PUBLISHED"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  {existingJob.status}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {isEditMode
                ? "Update requirements, compensation band, or role details."
                : "Post a verified role to attract top engineering talent."}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSavingDraft || isPublishing}
            onClick={handleSaveDraft}
            className="h-9 px-3.5 text-xs font-bold rounded-xl cursor-pointer bg-white border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5"
          >
            {isSavingDraft ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span>{isEditMode ? "Save Changes" : "Save Draft"}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={isSavingDraft || isPublishing}
            onClick={handlePublishLive}
            className="h-9 px-4 text-xs font-bold rounded-xl cursor-pointer shadow-md shadow-primary-600/10 flex items-center gap-1.5"
          >
            {isPublishing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Rocket className="w-3.5 h-3.5" />
            )}
            <span>Publish Live</span>
          </Button>
        </div>
      </div>

      {/* 2. Wizard Sections */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handlePublishLive();
        }}
        className="space-y-6"
      >
        <PostJobBasicInfoSection
          title={title}
          setTitle={setTitle}
          jobType={jobType}
          setJobType={setJobType}
          workMode={workMode}
          setWorkMode={setWorkMode}
          location={location}
          setLocation={setLocation}
          openings={openings}
          setOpenings={setOpenings}
        />

        <PostJobSalarySection
          minExp={minExp}
          setMinExp={setMinExp}
          maxExp={maxExp}
          setMaxExp={setMaxExp}
          salaryMin={salaryMin}
          setSalaryMin={setSalaryMin}
          salaryMax={salaryMax}
          setSalaryMax={setSalaryMax}
          salaryPeriod={salaryPeriod}
          setSalaryPeriod={setSalaryPeriod}
        />

        <PostJobSkillsSelector skills={skills} setSkills={setSkills} />

        <PostJobDescriptionSection
          title={title}
          skills={skills}
          minExperienceYears={minExp}
          workMode={workMode}
          location={location}
          description={description}
          setDescription={setDescription}
        />

        {/* Bottom Banner Actions */}
        <div className="p-5 rounded-2xl bg-primary-50/60 border border-primary-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary-600 text-white flex items-center justify-center font-bold shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">
                Ready to review and publish?
              </p>
              <p className="text-[11px] text-slate-500">
                You can edit, pause, or archive this opening at any time from
                your dashboard.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSavingDraft || isPublishing}
              onClick={handleSaveDraft}
              className="h-10 px-4 text-xs font-bold rounded-xl cursor-pointer bg-white"
            >
              Save as Draft
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isSavingDraft || isPublishing}
              onClick={handlePublishLive}
              className="h-10 px-5 text-xs font-bold rounded-xl cursor-pointer"
            >
              Publish Opening Live
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
