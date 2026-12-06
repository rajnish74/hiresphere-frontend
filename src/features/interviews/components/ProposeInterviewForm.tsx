import React, { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import {
  defaultTomorrowDate,
  todayDateString,
} from "@/features/interviews/utils/interviewFormat";
import type { ProposeInterviewPayload } from "@/types/interviewSchedule";

interface Props {
  isSubmitting: boolean;
  onSubmit: (payload: ProposeInterviewPayload) => void;
}

interface DraftSlot {
  date: string;
  time: string;
  durationMins: number;
}

export const ProposeInterviewForm: React.FC<Props> = ({
  isSubmitting,
  onSubmit,
}) => {
  const [roundTitle, setRoundTitle] = useState("Technical Round 1");
  const [meetingLink, setMeetingLink] = useState("");
  const [notes, setNotes] = useState("");
  const [slots, setSlots] = useState<DraftSlot[]>([
    { date: defaultTomorrowDate(), time: "11:00", durationMins: 45 },
    { date: defaultTomorrowDate(), time: "15:00", durationMins: 45 },
  ]);

  const minDate = todayDateString();

  const updateSlot = (index: number, patch: Partial<DraftSlot>) => {
    setSlots((prev) =>
      prev.map((s, idx) => (idx === index ? { ...s, ...patch } : s)),
    );
  };

  const addSlotRow = () => {
    if (slots.length >= 5) return;
    setSlots((prev) => [
      ...prev,
      { date: defaultTomorrowDate(), time: "16:30", durationMins: 45 },
    ]);
  };

  const removeSlotRow = (index: number) => {
    if (slots.length <= 1) return;
    setSlots((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roundTitle.trim()) {
      toast.error("Please enter an interview round title.");
      return;
    }

    const builtSlots: Array<{ startsAt: string; endsAt: string }> = [];
    for (const s of slots) {
      if (!s.date || !s.time) {
        toast.error("Please fill date and time for every slot.");
        return;
      }
      const start = new Date(`${s.date}T${s.time}:00`);
      if (Number.isNaN(start.getTime())) {
        toast.error("Invalid slot date/time.");
        return;
      }
      if (start.getTime() < Date.now() - 60_000) {
        toast.error("Interview slots must be in the future.");
        return;
      }
      const end = new Date(start.getTime() + s.durationMins * 60_000);
      builtSlots.push({
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
      });
    }

    onSubmit({
      roundTitle: roundTitle.trim(),
      meetingLink: meetingLink.trim() || undefined,
      notes: notes.trim() || undefined,
      slots: builtSlots,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-primary-200/80 bg-primary-50/30 p-4 space-y-3"
    >
      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-slate-700">
          Interview Round Title
        </label>
        <input
          type="text"
          value={roundTitle}
          onChange={(e) => setRoundTitle(e.target.value)}
          placeholder="e.g. Technical Round 1"
          className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-slate-700">
          External Meeting Link (optional — HireSphere Live Room is
          auto-created)
        </label>
        <input
          type="url"
          value={meetingLink}
          onChange={(e) => setMeetingLink(e.target.value)}
          placeholder="https://meet.google.com/..."
          className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-semibold text-slate-700">
            Proposed Time Slots ({slots.length}/5)
          </label>
          {slots.length < 5 && (
            <button
              type="button"
              onClick={addSlotRow}
              className="text-[11px] font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
            >
              + Add slot
            </button>
          )}
        </div>

        {slots.map((slot, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 rounded-xl bg-white border border-slate-200/80 p-2"
          >
            <input
              type="date"
              min={minDate}
              value={slot.date}
              onChange={(e) => updateSlot(idx, { date: e.target.value })}
              className="flex-1 min-w-0 h-8 rounded-lg border border-slate-200 px-2 text-xs text-slate-800"
            />
            <input
              type="time"
              value={slot.time}
              onChange={(e) => updateSlot(idx, { time: e.target.value })}
              className="w-24 h-8 rounded-lg border border-slate-200 px-2 text-xs text-slate-800"
            />
            <select
              value={slot.durationMins}
              onChange={(e) =>
                updateSlot(idx, { durationMins: Number(e.target.value) })
              }
              className="w-20 h-8 rounded-lg border border-slate-200 px-1.5 text-xs text-slate-700 bg-white"
            >
              <option value={30}>30m</option>
              <option value={45}>45m</option>
              <option value={60}>60m</option>
              <option value={90}>90m</option>
            </select>
            {slots.length > 1 && (
              <button
                type="button"
                onClick={() => removeSlotRow(idx)}
                className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                aria-label="Remove slot"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-slate-700">
          Notes for Candidate (optional)
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Topics to expect, interviewer name, or prep notes..."
          className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <Button
        type="submit"
        size="sm"
        disabled={isSubmitting}
        className="w-full h-9 rounded-xl text-xs font-semibold cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
            Sending slots...
          </>
        ) : (
          "Send Interview Slots"
        )}
      </Button>
    </form>
  );
};
