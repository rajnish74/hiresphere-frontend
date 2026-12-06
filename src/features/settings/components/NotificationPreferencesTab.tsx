import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { candidateService } from "@/services/candidateService";
import { Bell, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const NotificationPreferencesTab: React.FC = () => {
  const [preferences, setPreferences] = useState({
    APPLICATION_UPDATES: true,
    JOB_ALERTS: true,
    PRODUCT_NEWS: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadPreferences = async () => {
      setIsLoading(true);
      try {
        const res = await candidateService.getNotificationPreferences();
        if (res?.data && Array.isArray(res.data)) {
          const map: Record<string, boolean> = {};
          res.data.forEach((p: any) => {
            map[p.category] = p.enabled;
          });
          setPreferences((prev) => ({
            ...prev,
            APPLICATION_UPDATES:
              map.APPLICATION_UPDATES ?? prev.APPLICATION_UPDATES,
            JOB_ALERTS: map.JOB_ALERTS ?? prev.JOB_ALERTS,
            PRODUCT_NEWS: map.PRODUCT_NEWS ?? prev.PRODUCT_NEWS,
          }));
        }
      } catch {
        // Fallback default preferences
      } finally {
        setIsLoading(false);
      }
    };

    loadPreferences();
  }, []);

  const handleTogglePref = async (key: keyof typeof preferences) => {
    const updated = {
      ...preferences,
      [key]: !preferences[key],
    };
    setPreferences(updated);

    try {
      await candidateService.updateNotificationPreferences(updated);
      toast.success("Notification preferences updated");
    } catch (err: any) {
      toast.error("Failed to save preference", {
        description: err.response?.data?.message || "Try again later",
      });
      setPreferences(preferences);
    }
  };

  return (
    <Card className="p-6 sm:p-8 space-y-6 bg-white border-slate-200 shadow-xs animate-in fade-in duration-150">
      <div>
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary-600" />
          Email & Platform Notifications
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Choose the alerts you want delivered to your email inbox and
          notification bell.
        </p>
      </div>

      {isLoading ? (
        <div className="p-8 text-center space-y-2">
          <Loader2 className="w-6 h-6 text-primary-600 animate-spin mx-auto" />
          <p className="text-xs text-slate-400">
            Loading preferences from backend...
          </p>
        </div>
      ) : (
        <div className="space-y-4 divide-y divide-slate-100">
          {/* 1. Application Status Updates */}
          <div className="pt-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-900">
                Application Status & Review Updates
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
                Instant alerts when an employer shortlists your candidature,
                schedules a technical interview, or releases feedback.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.APPLICATION_UPDATES}
              onChange={() => handleTogglePref("APPLICATION_UPDATES")}
              className="w-5 h-5 rounded-md text-primary-600 focus:ring-primary-500 border-slate-300 cursor-pointer mt-1"
            />
          </div>

          {/* 2. Job Recommendations */}
          <div className="pt-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-900">
                Matching Engineering Job Alerts
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
                Weekly digests of verified tech openings that match your skill
                profile and salary criteria.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.JOB_ALERTS}
              onChange={() => handleTogglePref("JOB_ALERTS")}
              className="w-5 h-5 rounded-md text-primary-600 focus:ring-primary-500 border-slate-300 cursor-pointer mt-1"
            />
          </div>

          {/* 3. Product News */}
          <div className="pt-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-900">
                Product Announcements & Feature Updates
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
                Periodic emails about new HireSphere tools and tech hiring
                trends.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.PRODUCT_NEWS}
              onChange={() => handleTogglePref("PRODUCT_NEWS")}
              className="w-5 h-5 rounded-md text-primary-600 focus:ring-primary-500 border-slate-300 cursor-pointer mt-1"
            />
          </div>

          {/* 4. Mandatory Security Alerts */}
          <div className="pt-4 flex items-start justify-between gap-4 opacity-75">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-slate-900">
                  Account Security & Verification Notices
                </h4>
                <span className="text-[10px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full border border-primary-200">
                  Mandatory
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
                Critical security alerts such as password changes, email
                verification tokens, and suspicious logins.
              </p>
            </div>
            <input
              type="checkbox"
              checked={true}
              disabled
              className="w-5 h-5 rounded-md text-slate-400 border-slate-300 cursor-not-allowed mt-1"
            />
          </div>
        </div>
      )}
    </Card>
  );
};
