import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Mail, Plus, Send, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  bulkOpsService,
  type EmailTemplateItem,
} from "@/services/bulkOpsService";
import { getErrorMessage } from "@/lib/errors";

const PLACEHOLDERS = ["{{candidateName}}", "{{jobTitle}}", "{{companyName}}"];

interface BulkEmailModalProps {
  open: boolean;
  selectedIds: number[];
  onClose: () => void;
  onSent: () => void;
}

export const BulkEmailModal: React.FC<BulkEmailModalProps> = ({
  open,
  selectedIds,
  onClose,
  onSent,
}) => {
  const queryClient = useQueryClient();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [newTemplateName, setNewTemplateName] = useState("");
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);

  const queryKey = ["recruiter", "email-templates"];

  const { data: templates = [], isLoading } = useQuery({
    queryKey,
    queryFn: bulkOpsService.listTemplates,
    enabled: open,
  });

  const saveTemplateMutation = useMutation({
    mutationFn: () =>
      bulkOpsService.createTemplate({
        name: newTemplateName.trim(),
        subject: subject.trim(),
        body: body.trim(),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.success("Template saved for your team!");
      setNewTemplateName("");
      setShowSaveTemplate(false);
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to save template")),
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: (id: number) => bulkOpsService.deleteTemplate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.info("Template deleted");
    },
  });

  const sendMutation = useMutation({
    mutationFn: () =>
      bulkOpsService.bulkSendEmail(selectedIds, subject.trim(), body.trim()),
    onSuccess: (res) => {
      toast.success(
        `Sent ${res.sentCount} personalized email${res.sentCount === 1 ? "" : "s"}`,
      );
      onSent();
      onClose();
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to send bulk emails")),
  });

  if (!open) return null;

  const applyTemplate = (t: EmailTemplateItem) => {
    setSubject(t.subject);
    setBody(t.body);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Send Personalized Bulk Email ({selectedIds.length} candidate
                {selectedIds.length === 1 ? "" : "s"})
              </h3>
              <p className="text-xs text-slate-500">
                Placeholders auto-fill per candidate before sending.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Saved Templates Strip */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Saved Company Templates
            </p>
            {isLoading ? (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading
                templates...
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {templates.map((t) => (
                  <div
                    key={t.id}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-1.5 py-1 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => applyTemplate(t)}
                      className="cursor-pointer font-semibold text-slate-700 hover:text-primary-600"
                    >
                      {t.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTemplateMutation.mutate(t.id)}
                      className="cursor-pointer rounded p-1 text-slate-400 hover:text-red-600"
                      title="Delete template"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Placeholder Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400">
              Insert variable:
            </span>
            {PLACEHOLDERS.map((ph) => (
              <button
                key={ph}
                type="button"
                onClick={() =>
                  setBody((prev) => `${prev}${prev ? " " : ""}${ph}`)
                }
                className="cursor-pointer rounded-lg border border-primary-100 bg-primary-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary-700 hover:bg-primary-100"
              >
                {ph}
              </button>
            ))}
          </div>

          {/* Subject & Body */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700">
                Subject
              </label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Update regarding {{jobTitle}} at {{companyName}}"
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">
                Message
              </label>
              <textarea
                rows={7}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Hi {{candidateName}}, ..."
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed outline-none focus:border-primary-500"
              />
            </div>
          </div>

          {/* Optional Save as Template */}
          {showSaveTemplate ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <input
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                placeholder="Template name (e.g. Round 2 Invite)"
                className="h-8 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs outline-none"
              />
              <button
                type="button"
                disabled={
                  !newTemplateName.trim() ||
                  !subject.trim() ||
                  !body.trim() ||
                  saveTemplateMutation.isPending
                }
                onClick={() => saveTemplateMutation.mutate()}
                className="cursor-pointer rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowSaveTemplate(false)}
                className="cursor-pointer text-xs text-slate-500 px-2"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowSaveTemplate(true)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Save current draft as reusable
              template
            </button>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!subject.trim() || !body.trim() || sendMutation.isPending}
            onClick={() => sendMutation.mutate()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {sendMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Send to {selectedIds.length} Candidate
            {selectedIds.length === 1 ? "" : "s"}
          </button>
        </div>
      </div>
    </div>
  );
};
