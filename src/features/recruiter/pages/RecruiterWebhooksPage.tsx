import React, { useEffect, useState } from "react";
import { Check, Copy, Loader2, Webhook } from "lucide-react";
import { toast } from "sonner";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/lib/errors";
import {
  webhookService,
  type WebhookEndpoint,
  type WebhookEventType,
} from "@/services/webhookService";
import { WebhookEndpointCard } from "../components/webhook/WebhookEndpointCard";
import { WebhookCreateForm } from "../components/webhook/WebhookCreateForm";

export const RecruiterWebhooksPage: React.FC = () => {
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>([]);
  const [loading, setLoading] = useState(true);
  // signing secret is shown only once right after creation
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    webhookService
      .list()
      .then(setEndpoints)
      .catch((err) =>
        toast.error(getErrorMessage(err, "Could not load webhooks")),
      )
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (payload: {
    url: string;
    description?: string;
    events: WebhookEventType[];
  }) => {
    try {
      const created = await webhookService.create(payload);
      setEndpoints((prev) => [created, ...prev]);
      setRevealedSecret(created.signingSecret);
      toast.success("Webhook endpoint created");
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not create webhook"));
      return false;
    }
  };

  const copySecret = () => {
    if (!revealedSecret) return;
    void navigator.clipboard.writeText(revealedSecret);
    setCopied(true);
    toast.success("Signing secret copied");
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <PageContainer>
      <PageHeader
        title="Outbound Webhooks"
        description="Send signed HMAC-SHA256 real-time HTTP events to your Slack, HRMS, or custom backend."
      />

      {revealedSecret && (
        <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-amber-900">
              Save your signing secret now — it won&apos;t be shown again:
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={copySecret}
                className="h-8 gap-1.5 text-xs"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                Copy secret
              </Button>
              <button
                type="button"
                onClick={() => setRevealedSecret(null)}
                className="cursor-pointer text-xs font-semibold text-amber-800 underline"
              >
                Dismiss
              </button>
            </div>
          </div>
          <code className="block break-all rounded-lg border border-amber-200 bg-white px-3 py-2 font-mono text-xs text-slate-800">
            {revealedSecret}
          </code>
        </div>
      )}

      <WebhookCreateForm onCreate={handleCreate} />

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading endpoints...
        </div>
      ) : endpoints.length === 0 ? (
        <Card className="border-dashed border-slate-300 bg-slate-50/50 p-8 text-center">
          <Webhook className="mx-auto mb-2 h-7 w-7 text-slate-400" />
          <p className="text-sm font-semibold text-slate-700">
            No webhook endpoints yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Add a URL above (try webhook.site for testing) to receive real-time
            signed events.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {endpoints.map((ep) => (
            <WebhookEndpointCard
              key={ep.id}
              endpoint={ep}
              onUpdated={(u) =>
                setEndpoints((prev) => prev.map((x) => (x.id === u.id ? u : x)))
              }
              onDeleted={(id) =>
                setEndpoints((prev) => prev.filter((x) => x.id !== id))
              }
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
};

export default RecruiterWebhooksPage;
