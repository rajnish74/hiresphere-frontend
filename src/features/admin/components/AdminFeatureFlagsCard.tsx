import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Megaphone, Save, Sliders } from "lucide-react";
import { toast } from "sonner";
import {
  platformFlagService,
  type PlatformFlagItem,
} from "@/services/platformFlagService";
import { getErrorMessage } from "@/lib/errors";

const getFlagStyle = (key: string) => {
  if (key.startsWith("AI_")) {
    return {
      chip: "border-violet-200 bg-violet-50 text-violet-700",
      toggle: "bg-violet-600",
      tag: "AI",
    };
  }
  if (key === "MAINTENANCE_BANNER") {
    return {
      chip: "border-amber-200 bg-amber-50 text-amber-800",
      toggle: "bg-amber-500",
      tag: "Banner",
    };
  }
  if (key.endsWith("_ENABLED")) {
    return {
      chip: "border-rose-200 bg-rose-50 text-rose-700",
      toggle: "bg-emerald-600",
      tag: "Kill-Switch",
    };
  }
  return {
    chip: "border-sky-200 bg-sky-50 text-sky-700",
    toggle: "bg-sky-600",
    tag: "Comms",
  };
};

export const AdminFeatureFlagsCard: React.FC = () => {
  const queryClient = useQueryClient();
  const [bannerDraft, setBannerDraft] = useState<string | null>(null);

  const queryKey = ["admin", "platform-flags"];

  const { data: flags = [], isLoading } = useQuery({
    queryKey,
    queryFn: platformFlagService.listAdminFlags,
  });

  // Put MAINTENANCE_BANNER last so the 2-column grid stays symmetric with zero gaps
  const sortedFlags = useMemo(
    () =>
      [...flags].sort((a, b) =>
        a.flagKey === "MAINTENANCE_BANNER"
          ? 1
          : b.flagKey === "MAINTENANCE_BANNER"
            ? -1
            : 0,
      ),
    [flags],
  );

  const updateMutation = useMutation({
    mutationFn: ({
      flagKey,
      enabled,
      payloadText,
    }: {
      flagKey: string;
      enabled?: boolean;
      payloadText?: string;
    }) => platformFlagService.updateFlag(flagKey, { enabled, payloadText }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({
        queryKey: ["public", "platform-config"],
      });
      toast.success(
        `${updated.label} ${updated.enabled ? "enabled" : "disabled"}`,
      );
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to update flag")),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-xs text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-primary-600" />
        Loading platform controls...
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Sliders className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Live Feature Flags &amp; Platform Controls
            </h3>
            <p className="text-xs text-slate-500">
              Toggle AI features or kill-switches with zero server restart.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
          {flags.filter((f) => f.enabled).length} / {flags.length} active
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {sortedFlags.map((flag: PlatformFlagItem) => {
          const isBanner = flag.flagKey === "MAINTENANCE_BANNER";
          const currentBannerText = bannerDraft ?? flag.payloadText ?? "";
          const style = getFlagStyle(flag.flagKey);

          return (
            <div
              key={flag.flagKey}
              className={`space-y-2.5 rounded-xl border p-3.5 transition-colors ${
                isBanner ? "md:col-span-2" : ""
              } ${
                flag.enabled
                  ? "border-slate-200 bg-white"
                  : "border-slate-200/70 bg-slate-50/80"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900">
                      {flag.label}
                    </span>
                    <span
                      className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold ${style.chip}`}
                    >
                      {style.tag} · {flag.flagKey}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600">
                    {flag.description}
                  </p>
                  {flag.updatedBy && (
                    <p className="mt-1 text-[10px] text-slate-400">
                      {flag.updatedBy} ·{" "}
                      {new Date(flag.updatedAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={flag.enabled}
                  disabled={updateMutation.isPending}
                  onClick={() =>
                    updateMutation.mutate({
                      flagKey: flag.flagKey,
                      enabled: !flag.enabled,
                    })
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-60 ${
                    flag.enabled ? style.toggle : "bg-slate-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                      flag.enabled ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {isBanner && (
                <div className="flex flex-col gap-2 rounded-xl border border-amber-100 bg-amber-50/60 p-2.5 sm:flex-row sm:items-center">
                  <Megaphone className="h-4 w-4 shrink-0 text-amber-600" />
                  <input
                    type="text"
                    value={currentBannerText}
                    onChange={(e) => setBannerDraft(e.target.value)}
                    placeholder="Enter global banner announcement..."
                    className="h-8 flex-1 rounded-lg border border-amber-200 bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    disabled={updateMutation.isPending}
                    onClick={() =>
                      updateMutation.mutate({
                        flagKey: flag.flagKey,
                        payloadText: currentBannerText,
                      })
                    }
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-700 disabled:opacity-60"
                  >
                    <Save className="h-3 w-3" /> Save Message
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
