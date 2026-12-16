import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Send } from "lucide-react";
import { toast } from "sonner";
import { outreachService } from "@/services/outreachService";
import { CreateSequenceModal } from "./CreateSequenceModal";
import { SequenceListPanel } from "./SequenceListPanel";
import { SequenceDetailPanel } from "./SequenceDetailPanel";

export const RecruiterOutreachPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const { data: sequences = [], isLoading } = useQuery({
    queryKey: ["outreach-sequences"],
    queryFn: () => outreachService.listSequences(),
    refetchInterval: 15000,
  });

  useEffect(() => {
    if (sequences.length > 0 && !sequences.some((s) => s.id === selectedId)) {
      setSelectedId(sequences[0].id);
    }
  }, [sequences, selectedId]);

  const toggleMutation = useMutation({
    mutationFn: ({ id, next }: { id: number; next: "ACTIVE" | "PAUSED" }) =>
      outreachService.updateSequenceStatus(id, next),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["outreach-sequences"] });
      toast.success("Sequence status updated");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => outreachService.deleteSequence(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["outreach-sequences"] });
      toast.success("Sequence deleted");
    },
  });

  const selectedSequence = sequences.find((s) => s.id === selectedId) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Send className="w-5 h-5 text-indigo-600" />
            Outreach Sequences
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Automate multi-step candidate follow-ups with AI drafting and smart
            stop-on-reply rules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Sequence
        </button>
      </div>

      {isLoading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          Loading outreach sequences...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-1">
            <SequenceListPanel
              sequences={sequences}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onToggleStatus={(seq) =>
                toggleMutation.mutate({
                  id: seq.id,
                  next: seq.status === "ACTIVE" ? "PAUSED" : "ACTIVE",
                })
              }
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          </div>

          <div className="lg:col-span-2">
            {selectedSequence ? (
              <SequenceDetailPanel sequence={selectedSequence} />
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-xs text-slate-400">
                Select or create a sequence to enroll candidates and track email
                deliveries.
              </div>
            )}
          </div>
        </div>
      )}

      {showCreate && (
        <CreateSequenceModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            void queryClient.invalidateQueries({
              queryKey: ["outreach-sequences"],
            });
          }}
        />
      )}
    </div>
  );
};

export default RecruiterOutreachPage;
