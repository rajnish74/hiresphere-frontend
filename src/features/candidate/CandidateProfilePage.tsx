import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Briefcase,
  Code2,
  FileText,
  GraduationCap,
  Loader2,
  User,
  Wrench,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ProfileSidebarCard } from "./components/profile/ProfileSidebarCard";
import { PersonalInfoTab } from "./components/profile/PersonalInfoTab";
import { SkillsTab } from "./components/profile/SkillsTab";
import { ResumeTab } from "./components/profile/ResumeTab";
import { ExperienceTab } from "./components/profile/ExperienceTab";
import { EducationTab } from "./components/profile/EducationTab";
import { ProjectsTab } from "./components/profile/ProjectsTab";
import { CandidateGithubCard } from "./components/CandidateGithubCard";
import { useCandidateProfile } from "./hooks/useCandidateProfile";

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

  const p = useCandidateProfile();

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
      label: `Experience (${p.experiences.length})`,
      icon: Briefcase,
    },
    {
      key: "education",
      label: `Education (${p.educations.length})`,
      icon: GraduationCap,
    },
    { key: "projects", label: `Projects (${p.projects.length})`, icon: Code2 },
    { key: "skills", label: `Skills (${p.skills.length})`, icon: Wrench },
    { key: "resume", label: "Resume & Documents", icon: FileText },
  ];

  if (p.isLoading) {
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
          <ProfileSidebarCard {...p.profile} />
        </div>

        <div className="lg:col-span-3 space-y-6">
          <Card className="p-6 sm:p-8 shadow-xs">
            {activeTab === "personal" && (
              <PersonalInfoTab
                profile={p.profile}
                onChange={(fields) => p.setProfile({ ...p.profile, ...fields })}
                onSave={p.handleSavePersonalInfo}
              />
            )}
            {activeTab === "experience" && (
              <ExperienceTab
                experiences={p.experiences}
                onAdd={p.handleAddExperience}
                onDelete={p.handleDeleteExperience}
              />
            )}
            {activeTab === "education" && (
              <EducationTab
                educations={p.educations}
                onAdd={p.handleAddEducation}
                onDelete={p.handleDeleteEducation}
              />
            )}
            {activeTab === "projects" && (
              <ProjectsTab
                projects={p.projects}
                onAdd={p.handleAddProject}
                onDelete={p.handleDeleteProject}
              />
            )}
            {activeTab === "skills" && (
              <SkillsTab
                skills={p.skills}
                onAddSkill={p.handleAddSkill}
                onRemoveSkill={p.handleRemoveSkill}
              />
            )}
            {activeTab === "resume" && (
              <ResumeTab initialResumeName={p.resumeName} />
            )}
          </Card>

          {(activeTab === "personal" || activeTab === "projects") && (
            <CandidateGithubCard />
          )}
        </div>
      </div>
    </div>
  );
};
