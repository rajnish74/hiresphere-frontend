import React, { useState } from "react";
import { Download, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "@/services/apiClient";
import { getErrorMessage } from "@/lib/errors";

export const GdprDataExportCard: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await apiClient.get("/users/me/export-data", {
        responseType: "blob",
      });
      const blob = new Blob([res.data], { type: "application/json" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "hiresphere-my-data.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Your personal data archive (.json) has been downloaded.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not export account data"));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">
            Privacy &amp; Personal Data Export (GDPR)
          </h3>
          <p className="text-xs text-slate-500">
            Download a complete JSON copy of your HireSphere account, profile,
            applications, and alerts.
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={isExporting}
        onClick={() => void handleExport()}
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {isExporting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        Download My Data (.json)
      </button>
    </div>
  );
};
