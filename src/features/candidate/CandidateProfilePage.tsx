import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { ProfileSidebarCard } from "./components/profile/ProfileSidebarCard";
import { PersonalInfoTab } from "./components/profile/PersonalInfoTab";
import { SkillsTab } from "./components/profile/SkillsTab";
import { ResumeTab } from "./components/profile/ResumeTab";
import { ExperienceTab } from "./components/profile/ExperienceTab";
import { EducationTab } from "./components/profile/EducationTab";
import { ProjectsTab } from "./components/profile/ProjectsTab";

import { useCandidateProfile } from "./hooks/useCandidateProfile";
import {
  User,
  Briefcase,
  GraduationCap,
  Code2,
  Wrench,
  FileText,
  Loader2,
} from "lucide-react";
import { CandidateGithubCard } from "./components/CandidateGithubCard";

type TabKey =
  | "personal"
  | "experience"
  | "education"
  | "projects"
  | "skills"
  | "resume";

const VALID_TABS: TabKey[] = [
  "personal",
  "experience",
  "education",
  "projects",
  "skills",
  "resume",
];

export const CandidateProfilePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as TabKey | null;

  const [activeTab, setActiveTab] = useState<TabKey>(
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : "personal",
  );

  const {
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
  } = useCandidateProfile();

  useEffect(() => {
    if (tabParam && VALID_TABS.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (key: TabKey) => {
    setActiveTab(key);
    setSearchParams({ tab: key });
  };

  const tabs: {
    key: TabKey;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { key: "personal", label: "Personal Info", icon: User },
    {
      key: "experience",
      label: `Experience (${experiences.length})`,
      icon: Briefcase,
    },
    {
      key: "education",
      label: `Education (${educations.length})`,
      icon: GraduationCap,
    },
    { key: "projects", label: `Projects (${projects.length})`, icon: Code2 },
    { key: "skills", label: `Skills (${skills.length})`, icon: Wrench },
    { key: "resume", label: "Resume & Documents", icon: FileText },
  ];

  if (isLoading) {
    return (
      <div className="p-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
        <p className="text-xs text-slate-400 font-semibold">
          Loading profile data from database...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Candidate Profile
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your credentials, work history, projects, tech stack and
          verified resume.
        </p>
      </div>

      <Card className="p-1.5 shadow-2xs overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-primary-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="lg:col-span-1">
          <ProfileSidebarCard {...profile} />
        </div>

        <div className="lg:col-span-3 space-y-6">
          <Card className="p-6 sm:p-8 shadow-xs">
            {activeTab === "personal" && (
              <PersonalInfoTab
                profile={profile}
                onChange={(fields) => setProfile({ ...profile, ...fields })}
                onSave={handleSavePersonalInfo}
              />
            )}

            {activeTab === "experience" && (
              <ExperienceTab
                experiences={experiences}
                onAdd={handleAddExperience}
                onDelete={handleDeleteExperience}
              />
            )}

            {activeTab === "education" && (
              <EducationTab
                educations={educations}
                onAdd={handleAddEducation}
                onDelete={handleDeleteEducation}
              />
            )}

            {activeTab === "projects" && (
              <ProjectsTab
                projects={projects}
                onAdd={handleAddProject}
                onDelete={handleDeleteProject}
              />
            )}

            {activeTab === "skills" && (
              <SkillsTab
                skills={skills}
                resumeName={resumeName}
                onAddSkill={handleAddSkill}
                onAddSkillsBatch={handleAddSkillsBatch}
                onRemoveSkill={handleRemoveSkill}
                onGoToResume={() => handleTabChange("resume")}
              />
            )}

            {activeTab === "resume" && (
              <ResumeTab
                initialResumeName={resumeName}
                onResumeChange={setResumeName}
                onProfileUpdated={fetchProfile}
              />
            )}
          </Card>

          <CandidateGithubCard />
        </div>
      </div>
    </div>
  );
};
