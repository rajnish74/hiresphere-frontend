import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpRight,
  X,
  ClipboardList,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { initials } from "@/lib/format";
import { getErrorMessage } from "@/lib/errors";
import { CandidateInterviewPrepCard } from "@/features/ai/components/CandidateInterviewPrepCard";
import { ApplicationChatPanel } from "@/features/messaging/components/ApplicationChatPanel";
import {
  useApplicationDetail,
  useWithdrawApplication,
} from "../hooks/useApplications";
import { canWithdraw } from "../types";
import { ApplicationOverviewTab } from "./ApplicationOverviewTab";

interface Props {
  id: number | null;
  onClose: () => void;
}

type DrawerTab = "OVERVIEW" | "CHAT" | "AI_PREP";

export const ApplicationDrawer: React.FC<Props> = ({ id, onClose }) => {
  const open = id !== null;
  const {
    data: d,
    isLoading,
    isError,
    error,
    refetch,
  } = useApplicationDetail(id);
  const withdraw = useWithdrawApplication();
  const [confirming, setConfirming] = useState(false);
  const [activeTab, setActiveTab] = useState<DrawerTab>("OVERVIEW");

  useEffect(() => {
    setActiveTab("OVERVIEW");
  }, [id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && !confirming && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, confirming]);

  if (!open) return null;

  const isOffer = d?.status === "OFFER";
  const showPrepTab = d?.status === "SHORTLISTED" || d?.status === "INTERVIEW";

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Application details"
    >
      <button
        type="button"
        aria-label="Close details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-900/40 backdrop-blur-[2px]"
      />

      <aside className="absolute inset-y-0 right-0 flex w-full flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-200 sm:max-w-lg">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 bg-slate-50/70">
          {d ? (
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-sm font-extrabold text-white shadow-xs">
                {initials(d.companyName)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-slate-900">
                  {d.jobTitle}
                </h2>
                <p className="truncate text-xs font-medium text-slate-500">
                  {d.companyName}
                </p>
              </div>
            </div>
          ) : (
            <div className="h-11 w-48 animate-pulse rounded-xl bg-slate-100" />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        {d && (
          <div className="px-5 py-2.5 border-b border-slate-100 flex items-center gap-2 bg-white shrink-0">
            {[
              {
                key: "OVERVIEW" as const,
                label: "Overview",
                icon: ClipboardList,
              },
              { key: "CHAT" as const, label: "Messages", icon: MessageSquare },
              ...(showPrepTab
                ? [
                    {
                      key: "AI_PREP" as const,
                      label: "AI Prep",
                      icon: Sparkles,
                    },
                  ]
                : []),
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === t.key
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : isError || !d ? (
            <div
              role="alert"
              className="space-y-3 rounded-2xl border border-rose-100 bg-rose-50/60 p-6 text-center"
            >
              <AlertCircle className="mx-auto h-6 w-6 text-rose-500" />
              <p className="text-xs text-slate-600">
                {getErrorMessage(error, "Could not load this application.")}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="cursor-pointer"
              >
                Try again
              </Button>
            </div>
          ) : activeTab === "CHAT" ? (
            <ApplicationChatPanel key={`chat-${d.id}`} applicationId={d.id} />
          ) : activeTab === "AI_PREP" ? (
            <CandidateInterviewPrepCard
              key={`prep-${d.id}`}
              applicationId={d.id}
              status={d.status}
            />
          ) : (
            <ApplicationOverviewTab detail={d} />
          )}
        </div>

        {/* Footer */}
        {d && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-4">
            {canWithdraw(d.status) ? (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="cursor-pointer text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline"
              >
                {isOffer ? "Decline offer" : "Withdraw application"}
              </button>
            ) : (
              <span className="text-[11px] font-medium text-slate-400">
                This application is closed
              </span>
            )}
            <Link to={`/jobs/${d.jobId}`}>
              <Button
                size="sm"
                variant="outline"
                className="h-9 cursor-pointer rounded-xl px-4 text-xs font-semibold"
              >
                View job <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        )}
      </aside>

      {d && (
        <ConfirmationModal
          isOpen={confirming}
          title={isOffer ? "Decline this offer?" : "Withdraw this application?"}
          description={
            isOffer
              ? `This declines the offer from ${d.companyName} for ${d.jobTitle}. It cannot be undone.`
              : `Your application for ${d.jobTitle} at ${d.companyName} will be removed from their pipeline. It cannot be undone.`
          }
          confirmLabel={isOffer ? "Yes, decline offer" : "Yes, withdraw"}
          cancelLabel="Keep application"
          variant="danger"
          isLoading={withdraw.isPending}
          onConfirm={() =>
            withdraw.mutate(d.id, { onSuccess: () => setConfirming(false) })
          }
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
};
