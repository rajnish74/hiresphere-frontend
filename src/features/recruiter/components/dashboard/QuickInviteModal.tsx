import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  X,
  Mail,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import type { EnrichedApplication } from "./CompanyApplicationsTable";

interface QuickInviteModalProps {
  application: EnrichedApplication | null;
  companyName?: string;
  onClose: () => void;
}

export const QuickInviteModal: React.FC<QuickInviteModalProps> = ({
  application,
  companyName = "HireSphere Partner",
  onClose,
}) => {
  if (!application) return null;

  const candidateName =
    application.candidateName || application.applicantName || "Candidate";
  const candidateEmail = application.applicantEmail || "";
  const jobTitle = application.jobTitle || "Engineering Role";

  const defaultSubject = `Interview Invitation: ${jobTitle} at ${companyName}`;
  const defaultBody = `Hi ${candidateName},

Thank you for your application for the ${jobTitle} opening at ${companyName}. We have reviewed your background and would love to invite you for a 45-minute technical discussion with our hiring team.

Please let us know your availability over the next 2-3 business days (or reply with a couple of convenient time slots).

We look forward to speaking with you!

Best regards,
The Hiring Team
${companyName}`;

  const [subject, setSubject] = useState(defaultSubject);
  const [body, setBody] = useState(defaultBody);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    toast.success("Email invite copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendViaClient = () => {
    if (!candidateEmail) {
      toast.error("Candidate email address not found.");
      return;
    }
    const mailtoUrl = `mailto:${encodeURIComponent(candidateEmail)}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    toast.success("Opening default email client...");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      <div className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                1-Tap Interview Email Invite
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Inviting <strong>{candidateName}</strong> ({candidateEmail})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
              Email Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Invitation Message
              </label>
              <span className="text-[10px] text-primary-600 font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>Pre-filled ATS Template</span>
              </span>
            </div>
            <textarea
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full p-3.5 text-xs text-slate-700 font-mono rounded-xl border border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none transition-all resize-none leading-relaxed"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5 text-xs text-slate-500">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              Clicking "Send via Email Client" will launch your system email app
              (Gmail, Outlook, or Apple Mail) with this invite pre-filled.
            </span>
          </div>

          <div className="pt-2 flex items-center justify-between gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="h-10 px-4 text-xs font-semibold rounded-xl cursor-pointer flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Template</span>
                </>
              )}
            </Button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-10 px-3.5 text-xs font-semibold rounded-xl cursor-pointer text-slate-500"
              >
                Close
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSendViaClient}
                className="h-10 px-4 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white shadow-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Send via Email Client</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
