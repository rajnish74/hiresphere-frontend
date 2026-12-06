import React from "react";
import { Check, FileSpreadsheet, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface BulkActionBarProps {
  selectedCount: number;
  onBulkShortlist: () => void;
  onBulkDecline: () => void;
  onBulkExportCSV: () => void;
  onClearSelection: () => void;
  isProcessing: boolean;
}

export const BulkActionBar: React.FC<BulkActionBarProps> = ({
  selectedCount,
  onBulkShortlist,
  onBulkDecline,
  onBulkExportCSV,
  onClearSelection,
  isProcessing,
}) => {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-6 duration-200">
      <div className="bg-slate-950/95 backdrop-blur-md text-white border border-slate-800 shadow-2xl rounded-2xl px-5 py-3 flex items-center gap-3.5 sm:gap-4 shadow-slate-950/40">
        <div className="flex items-center gap-2 border-r border-slate-800 pr-3 sm:pr-4">
          <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
          <span className="font-mono text-xs font-bold text-white whitespace-nowrap">
            {selectedCount} Selected
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={onBulkShortlist}
            disabled={isProcessing}
            className="h-8 px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            {isProcessing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            <span>Bulk Shortlist</span>
          </Button>

          <Button
            size="sm"
            onClick={onBulkDecline}
            disabled={isProcessing}
            className="h-8 px-3 text-xs font-bold bg-rose-600/90 hover:bg-rose-600 text-white rounded-xl cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <X className="w-3.5 h-3.5" />
            <span>Bulk Decline</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onBulkExportCSV}
            disabled={isProcessing}
            className="h-8 px-3 text-xs font-semibold bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl cursor-pointer flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-primary-400" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>

        <button
          type="button"
          onClick={onClearSelection}
          disabled={isProcessing}
          className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer border-l border-slate-800 pl-3 sm:pl-4 font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
