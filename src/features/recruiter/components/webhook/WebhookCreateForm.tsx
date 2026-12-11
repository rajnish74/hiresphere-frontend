import React, { useState } from "react";
import { Loader2, Plus, Webhook } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { WebhookEventType } from "@/services/webhookService";

const AVAILABLE_EVENTS: { value: WebhookEventType; label: string }[] = [
  { value: "APPLICATION_SUBMITTED", label: "Application Submitted" },
  { value: "APPLICATION_STAGE_CHANGED", label: "Stage Changed" },
  { value: "INTERVIEW_SCHEDULED", label: "Interview Scheduled" },
  { value: "OFFER_SENT", label: "Offer Sent" },
  { value: "OFFER_ACCEPTED", label: "Offer Accepted" },
  { value: "OFFER_DECLINED", label: "Offer Declined" },
];

interface WebhookCreateFormProps {
  onCreate: (payload: {
    url: string;
    description?: string;
    events: WebhookEventType[];
  }) => Promise<boolean>;
}

export const WebhookCreateForm: React.FC<WebhookCreateFormProps> = ({
  onCreate,
}) => {
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [events, setEvents] = useState<WebhookEventType[]>([
    "APPLICATION_SUBMITTED",
    "APPLICATION_STAGE_CHANGED",
  ]);
  const [submitting, setSubmitting] = useState(false);

  const toggleEvent = (ev: WebhookEventType) => {
    setEvents((prev) =>
      prev.includes(ev) ? prev.filter((x) => x !== ev) : [...prev, ev],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || events.length === 0) return;

    setSubmitting(true);
    try {
      const ok = await onCreate({
        url: url.trim(),
        description: description.trim() || undefined,
        events,
      });
      if (ok) {
        setUrl("");
        setDescription("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="border-slate-200 bg-white p-6 shadow-xs">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Plus className="h-4 w-4 text-primary-600" />
          Add Webhook Endpoint
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            type="url"
            required
            placeholder="https://webhook.site/your-unique-id"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <Input
            type="text"
            placeholder="Description (e.g. Slack Hiring Alerts)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-600">
            Subscribe to events:
          </p>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_EVENTS.map((ev) => {
              const active = events.includes(ev.value);
              return (
                <button
                  key={ev.value}
                  type="button"
                  onClick={() => toggleEvent(ev.value)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-primary-600 bg-primary-50 text-primary-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {ev.label}
                </button>
              );
            })}
          </div>
        </div>

        <Button
          type="submit"
          disabled={submitting || !url.trim() || events.length === 0}
          className="gap-2"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Webhook className="h-4 w-4" />
          )}
          Create Endpoint
        </Button>
      </form>
    </Card>
  );
};
