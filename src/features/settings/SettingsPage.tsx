import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { UserAvatarUploader } from "@/components/common/UserAvatarUploader";
import { SecurityPasswordTab } from "./components/SecurityPasswordTab";
import { NotificationPreferencesTab } from "./components/NotificationPreferencesTab";
import { AccountIdentityTab } from "./components/AccountIdentityTab";
import { AiUsagePrivacyTab } from "./components/AiUsagePrivacyTab";
import { KeyRound, Bell, User, Sparkles, type LucideIcon } from "lucide-react";
import { GdprDataExportCard } from "./components/GdprDataExportCard";
import { MfaSecurityCard } from "./components/MfaSecurityCard";
import { TenantSecurityCard } from "./components/TenantSecurityCard";

type TabKey = "security" | "notifications" | "account" | "ai";

const BASE_TABS: { key: TabKey; label: string; icon: LucideIcon }[] = [
  { key: "security", label: "Security & Password", icon: KeyRound },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "account", label: "Profile & Identity", icon: User },
];

export const SettingsPage: React.FC = () => {
  const { user, avatarUrl, logout, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>("security");
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const tabs =
    user?.role === "CANDIDATE"
      ? [
          ...BASE_TABS,
          { key: "ai" as TabKey, label: "AI & Privacy", icon: Sparkles },
        ]
      : BASE_TABS;

  return (
    <PageContainer>
      <PageHeader
        title="Account Settings"
        description="Manage your login credentials, notification alerts and security preferences."
      />

      <UserAvatarUploader />

      {/* Tabs scroll sideways on small screens instead of wrapping */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex items-center gap-2 overflow-x-auto border-b border-slate-200 pb-px"
      >
        {tabs.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(key)}
              className={`flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-t-xl border-b-2 px-4 py-2.5 text-xs font-bold transition-all ${
                active
                  ? "border-primary-600 bg-primary-50/40 text-primary-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "security" && (
        <div className="space-y-6">
          <MfaSecurityCard />
          <SecurityPasswordTab
            user={user}
            onOpenLogoutModal={() => setIsLogoutModalOpen(true)}
          />
          {activeTab === "security" && (
            <div className="space-y-5">
              <SecurityPasswordTab
                user={user}
                onOpenLogoutModal={() => setIsLogoutModalOpen(true)}
              />
              {(user?.role === "RECRUITER" || user?.role === "ADMIN") && (
                <TenantSecurityCard />
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "notifications" && <NotificationPreferencesTab />}

      {activeTab === "account" && (
        <AccountIdentityTab
          user={user}
          avatarUrl={avatarUrl}
          onRefreshUser={refreshUser}
        />
      )}

      {activeTab === "ai" && user?.role === "CANDIDATE" && (
        <AiUsagePrivacyTab />
      )}

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        title="Sign out of HireSphere?"
        description="Are you sure you want to end your active session on this device? You can log back in anytime."
        confirmLabel="Yes, Sign Out"
        cancelLabel="Cancel"
        onConfirm={() => {
          setIsLogoutModalOpen(false);
          logout();
        }}
        onCancel={() => setIsLogoutModalOpen(false)}
      />

      <GdprDataExportCard />
    </PageContainer>
  );
};
