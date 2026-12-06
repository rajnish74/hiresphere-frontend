import React from "react";
import { Download, FileText, X } from "lucide-react";

interface ResumePreviewModalProps {
  blobUrl: string | null;
  candidateName: string;
  onClose: () => void;
}

export const ResumePreviewModal: React.FC<ResumePreviewModalProps> = ({
  blobUrl,
  candidateName,
  onClose,
}) => {
  if (!blobUrl) return null;

  const safeName = candidateName.replace(/\s+/g, "_");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary-600" />
            <h3 className="text-sm font-extrabold text-slate-900">
              {candidateName} — Resume Preview
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={blobUrl}
              download={`${safeName}_Resume.pdf`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-primary-700"
            >
              <Download className="h-3.5 w-3.5" /> Download PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <iframe
          src={blobUrl}
          title={`${candidateName} Resume`}
          className="h-full w-full flex-1 bg-slate-100"
        />
      </div>
    </div>
  );
};
