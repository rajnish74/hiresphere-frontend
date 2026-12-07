import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { candidateService } from "@/services/candidateService";
import { useAuth } from "@/context/AuthContext";
import type { ExperienceItem } from "../components/profile/ExperienceTab";
import type { EducationItem } from "../components/profile/EducationTab";
import type { ProjectItem } from "../components/profile/ProjectsTab";

export interface CandidateProfileForm {
  fullName: string;
  email: string;
  phone: string;
  title: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  aboutMe: string;
  visibility: string;
  openToWork: boolean;
}

export function useCandidateProfile() {
  const { user, refreshUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  const [profile, setProfile] = useState<CandidateProfileForm>({
    fullName: user?.fullName || "",
    email: user?.email || "",
    phone: "",
    title: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
    aboutMe: "",
    visibility: "PUBLIC",
    openToWork: true,
  });

  const [skills, setSkills] = useState<string[]>([]);
  const [resumeName, setResumeName] = useState<string | null>(null);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [educations, setEducations] = useState<EducationItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await candidateService.getProfile();
      const d = res?.data ?? res;
      if (d) {
        setProfile((prev) => ({
          ...prev,
          fullName: user?.fullName || prev.fullName,
          email: user?.email || prev.email,
          title: d.headline || "",
          location: d.location || "",
          aboutMe: d.summary || "",
          linkedin: d.linkedinUrl || "",
          github: d.githubUrl || "",
          portfolio: d.portfolioUrl || "",
          visibility: d.visibility || "PUBLIC",
          openToWork: d.openToWork ?? true,
        }));

        setSkills(Array.isArray(d.skills) ? d.skills : []);
        setExperiences(Array.isArray(d.experience) ? d.experience : []);
        setEducations(Array.isArray(d.education) ? d.education : []);
        setProjects(Array.isArray(d.projects) ? d.projects : []);
        setResumeName(d.resume?.originalName ?? d.resume?.fileName ?? null);
      }
    } catch {
      // Fallback gracefully
    } finally {
      setIsLoading(false);
    }
  }, [user?.email, user?.fullName]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSavePersonalInfo = async () => {
    try {
      await candidateService.updateProfile({
        headline: profile.title,
        summary: profile.aboutMe,
        location: profile.location,
        linkedinUrl: profile.linkedin || undefined,
        githubUrl: profile.github || undefined,
        portfolioUrl: profile.portfolio || undefined,
        visibility: profile.visibility || "PUBLIC",
        openToWork: profile.openToWork ?? true,
      });

      try {
        await candidateService.updateUserAccount({
          fullName: profile.fullName,
          phone: profile.phone?.replace(/[^0-9+]/g, "") || undefined,
        });
        await refreshUser();
      } catch {
        // Silent
      }

      toast.success("Personal Details Updated!");
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const handleAddExperience = async (item: ExperienceItem) => {
    try {
      await candidateService.addExperience(item);
      toast.success("Experience Added to Profile!");
      await fetchProfile();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to add experience");
    }
  };

  const handleDeleteExperience = async (id: number) => {
    try {
      await candidateService.deleteExperience(id);
      toast.info("Experience Removed");
      setExperiences((prev) => prev.filter((e) => e.id !== id));
    } catch {
      toast.error("Failed to delete experience");
    }
  };

  const handleAddEducation = async (item: EducationItem) => {
    try {
      await candidateService.addEducation(item);
      toast.success("Education Added to Profile!");
      await fetchProfile();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to add education");
    }
  };

  const handleDeleteEducation = async (id: number) => {
    try {
      await candidateService.deleteEducation(id);
      toast.info("Education Removed");
      setEducations((prev) => prev.filter((e) => e.id !== id));
    } catch {
      toast.error("Failed to delete education");
    }
  };

  const handleAddProject = async (item: ProjectItem) => {
    try {
      await candidateService.addProject(item);
      toast.success("Project Added to Portfolio!");
      await fetchProfile();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to add project");
    }
  };

  const handleDeleteProject = async (id: number) => {
    try {
      await candidateService.deleteProject(id);
      toast.info("Project Removed");
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch {
      toast.error("Failed to delete project");
    }
  };

  const handleAddSkill = async (newSkill: string) => {
    if (skills.some((s) => s.toLowerCase() === newSkill.toLowerCase())) return;
    const updated = [...skills, newSkill];
    setSkills(updated);
    try {
      await candidateService.updateSkills(updated);
      toast.success("Skill Added", { description: newSkill });
    } catch {
      setSkills(skills);
      toast.error("Failed to save skill");
    }
  };

  const handleAddSkillsBatch = async (newSkills: string[]) => {
    const existingKeys = new Set(skills.map((s) => s.toLowerCase()));
    const toAdd = newSkills.filter((s) => !existingKeys.has(s.toLowerCase()));
    if (toAdd.length === 0) return;

    const merged = [...skills, ...toAdd];
    setSkills(merged);
    try {
      await candidateService.updateSkills(merged);
    } catch {
      setSkills(skills);
      toast.error("Failed to save extracted skills");
    }
  };

  const handleRemoveSkill = async (skillToRemove: string) => {
    const updated = skills.filter((s) => s !== skillToRemove);
    setSkills(updated);
    try {
      await candidateService.updateSkills(updated);
      toast.info("Skill Removed");
    } catch {
      setSkills(skills);
      toast.error("Failed to remove skill");
    }
  };

  return {
    isLoading,
    profile,
    setProfile,
    skills,
    resumeName,
    setResumeName,
    experiences,
    educations,
    projects,
    fetchProfile,
    handleSavePersonalInfo,
    handleAddExperience,
    handleDeleteExperience,
    handleAddEducation,
    handleDeleteEducation,
    handleAddProject,
    handleDeleteProject,
    handleAddSkill,
    handleAddSkillsBatch,
    handleRemoveSkill,
  };
}
