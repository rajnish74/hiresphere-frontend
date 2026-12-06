import React from "react";
import { Card } from "@/components/ui/Card";
import {
  Eye,
  X,
  Calendar,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export interface ProfileViewerItem {
  companyId?: number;
  companyName: string;
  lastViewedOn: string;
}

interface ProfileViewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  viewers: ProfileViewerItem[];
  totalViews: number;
}

export const ProfileViewsModal: React.FC<ProfileViewsModalProps> = ({
  isOpen,
  onClose,
  viewers,
  totalViews,
}) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <Card className="w-full max-w-lg p-6 space-y-5 bg-white shadow-2xl rounded-2xl border-slate-100 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Recruiter Profile Views
            </h3>
            <p className="text-xs text-slate-500">
              <strong className="text-slate-800">
                {totalViews} hiring teams
              </strong>{" "}
              viewed your profile in the last 30 days
            </p>
          </div>
        </div>

        {/* Viewers List */}
        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {viewers.length === 0 ? (
            <div className="p-8 text-center bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
              <Sparkles className="w-7 h-7 text-primary-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">
                No profile views recorded yet
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Keep your profile 100% updated and apply to jobs to increase
                recruiter visibility.
              </p>
            </div>
          ) : (
            viewers.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-white flex items-center justify-between gap-3 hover:border-primary-200 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                    {(item.companyName || "CO").substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {item.companyName}
                    </h4>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3" /> Viewed on{" "}
                      {item.lastViewedOn}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    navigate(`/jobs?q=${encodeURIComponent(item.companyName)}`);
                  }}
                  className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>Jobs</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer Info */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <span>Synced with Spring Boot Analytics</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </Card>
    </div>
  );
};
