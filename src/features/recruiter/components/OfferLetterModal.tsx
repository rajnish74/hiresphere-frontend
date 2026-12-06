import React, { useState } from "react";
import { X, Printer, FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  candidateName: string;
  jobTitle: string;
  defaultCompanyName?: string;
}

function defaultJoiningDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

function escapeHtml(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const OfferLetterModal: React.FC<Props> = ({
  isOpen,
  onClose,
  candidateName,
  jobTitle,
  defaultCompanyName = "HireSphere Verified Employer",
}) => {
  const [companyName, setCompanyName] = useState(defaultCompanyName);
  const [annualCtc, setAnnualCtc] = useState("₹12,00,000 / year");
  const [joiningDate, setJoiningDate] = useState(defaultJoiningDate());
  const [workMode, setWorkMode] = useState("Hybrid — Bengaluru");
  const [signatoryName, setSignatoryName] = useState("Hiring Lead");
  const [signatoryTitle, setSignatoryTitle] = useState("Talent Acquisition");

  if (!isOpen) return null;

  const formattedDate = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedJoining = joiningDate
    ? new Date(`${joiningDate}T00:00:00`).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "To be mutually agreed";

  const handlePrintPdf = () => {
    const win = window.open("", "_blank", "width=860,height=1000");
    if (!win) return;

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Offer Letter - ${escapeHtml(candidateName)}</title>
  <style>
    @page { size: A4; margin: 18mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; line-height: 1.6; max-width: 720px; margin: 0 auto; padding: 24px; }
    .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #4f46e5; padding-bottom: 14px; margin-bottom: 28px; }
    .company { font-size: 22px; font-weight: 800; color: #0f172a; }
    .badge { font-size: 11px; font-weight: 700; color: #4f46e5; text-transform: uppercase; letter-spacing: 0.08em; }
    .date { font-size: 12px; color: #64748b; }
    h1 { font-size: 18px; margin: 0 0 18px; }
    p { font-size: 13px; margin: 0 0 14px; color: #334155; }
    .summary { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 20px; margin: 20px 0; }
    .row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
    .row:last-child { border-bottom: none; }
    .label { color: #64748b; font-weight: 600; }
    .val { color: #0f172a; font-weight: 700; }
    .sig { margin-top: 44px; display: flex; justify-content: space-between; gap: 40px; }
    .sig-box { flex: 1; border-top: 1px solid #94a3b8; padding-top: 8px; font-size: 12px; }
    .footer { margin-top: 40px; font-size: 10px; color: #94a3b8; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="badge">Official Offer of Employment</div>
      <div class="company">${escapeHtml(companyName)}</div>
    </div>
    <div class="date">${escapeHtml(formattedDate)}</div>
  </div>

  <h1>Dear ${escapeHtml(candidateName)},</h1>
  <p>We are delighted to extend an official offer of employment for the position of <strong>${escapeHtml(jobTitle)}</strong> at <strong>${escapeHtml(companyName)}</strong>. Following our interviews, we were impressed by your technical depth and believe you will make a strong impact on our team.</p>

  <div class="summary">
    <div class="row"><span class="label">Position</span><span class="val">${escapeHtml(jobTitle)}</span></div>
    <div class="row"><span class="label">Compensation (Annual CTC)</span><span class="val">${escapeHtml(annualCtc)}</span></div>
    <div class="row"><span class="label">Expected Joining Date</span><span class="val">${escapeHtml(formattedJoining)}</span></div>
    <div class="row"><span class="label">Work Arrangement</span><span class="val">${escapeHtml(workMode)}</span></div>
  </div>

  <p>Please review the terms above and confirm your acceptance by replying through HireSphere or signing below. This offer is valid for 7 calendar days from the date of issue.</p>
  <p>We look forward to welcoming you to ${escapeHtml(companyName)}!</p>

  <div class="sig">
    <div class="sig-box">
      <strong>${escapeHtml(signatoryName)}</strong><br/>
      ${escapeHtml(signatoryTitle)}, ${escapeHtml(companyName)}
    </div>
    <div class="sig-box">
      <strong>Candidate Acceptance</strong><br/>
      ${escapeHtml(candidateName)} · Date: ______________
    </div>
  </div>

  <div class="footer">Generated via HireSphere ATS · Confidential Employment Offer</div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
      />
      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-primary-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Generate Offer Letter PDF
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-xs">
          <div className="rounded-xl bg-primary-50/60 border border-primary-100 px-3.5 py-2.5 text-primary-900">
            Preparing offer for <strong>{candidateName}</strong> —{" "}
            <strong>{jobTitle}</strong>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">
                Company Name
              </label>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full h-9 rounded-xl border border-slate-200 px-3"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Annual CTC</label>
              <input
                value={annualCtc}
                onChange={(e) => setAnnualCtc(e.target.value)}
                className="w-full h-9 rounded-xl border border-slate-200 px-3"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">
                Joining Date
              </label>
              <input
                type="date"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full h-9 rounded-xl border border-slate-200 px-3"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">
                Work Mode / Location
              </label>
              <input
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="w-full h-9 rounded-xl border border-slate-200 px-3"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">
                Signatory Name
              </label>
              <input
                value={signatoryName}
                onChange={(e) => setSignatoryName(e.target.value)}
                className="w-full h-9 rounded-xl border border-slate-200 px-3"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">
                Signatory Title
              </label>
              <input
                value={signatoryTitle}
                onChange={(e) => setSignatoryTitle(e.target.value)}
                className="w-full h-9 rounded-xl border border-slate-200 px-3"
              />
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={onClose}
            className="h-9 rounded-xl px-4 text-xs cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handlePrintPdf}
            className="h-9 rounded-xl px-4 text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5" />
            Print / Save Offer PDF
          </Button>
        </div>
      </div>
    </div>
  );
};
