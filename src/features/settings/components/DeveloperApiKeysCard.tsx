import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, KeyRound, Plus, Terminal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL } from "@/services/apiClient";
import {
  apiKeyService,
  type ApiKeyScope,
  type ApiKeySummaryDto,
} from "@/services/apiKeyService";
import { getErrorMessage } from "@/lib/errors";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";

export const DeveloperApiKeysCard: React.FC = () => {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState<ApiKeyScope[]>(["JOBS_READ"]);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<ApiKeySummaryDto | null>(
    null,
  );

  const { data: keys = [], isLoading } = useQuery({
    queryKey: ["recruiter", "api-keys"],
    queryFn: apiKeyService.list,
  });

  const createMutation = useMutation({
    mutationFn: () => apiKeyService.create(name.trim(), scopes),
    onSuccess: (res) => {
      setRevealedKey(res.rawKey);
      setName("");
      qc.invalidateQueries({ queryKey: ["recruiter", "api-keys"] });
      toast.success("API key created! Copy it now — it won't be shown again.");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not generate API key.")),
  });

  const revokeMutation = useMutation({
    mutationFn: (id: number) => apiKeyService.revoke(id),
    onSuccess: () => {
      setRevokeTarget(null);
      qc.invalidateQueries({ queryKey: ["recruiter", "api-keys"] });
      toast.success("API key revoked immediately.");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not revoke API key.")),
  });

  const toggleScope = (scope: ApiKeyScope) => {
    setScopes((prev) =>
      prev.includes(scope)
        ? prev.length > 1
          ? prev.filter((s) => s !== scope)
          : prev
        : [...prev, scope],
    );
  };

  const copyText = (text: string, label: string) => {
    void navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(`${label} copied to clipboard`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
            <KeyRound className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Developer API Keys (External v1 API)
            </h4>
            <p className="text-[11px] text-slate-500">
              SHA-256 hashed scoped keys to sync published jobs &amp; applicants
              into your career site.
            </p>
          </div>
        </div>
      </div>

      {/* Create Key Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          createMutation.mutate();
        }}
        className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Key label (e.g. Careers Website Sync)"
          maxLength={80}
          className="h-9 min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
        />

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          {(["JOBS_READ", "APPLICATIONS_READ"] as const).map((sc) => (
            <label
              key={sc}
              className="inline-flex cursor-pointer items-center gap-1.5"
            >
              <input
                type="checkbox"
                checked={scopes.includes(sc)}
                onChange={() => toggleScope(sc)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span className="font-mono text-[11px]">{sc}</span>
            </label>
          ))}
        </div>

        <button
          type="submit"
          disabled={!name.trim() || createMutation.isPending}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          {createMutation.isPending ? "Generating..." : "Generate Key"}
        </button>
      </form>

      {/* One-Time Reveal Banner */}
      {revealedKey && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-emerald-900">
              Save your secret key now — it will never be shown again!
            </p>
            <button
              type="button"
              onClick={() => setRevealedKey(null)}
              className="cursor-pointer text-[11px] font-semibold text-emerald-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
          <div className="flex items-center gap-2">
            <code className="flex-1 overflow-x-auto rounded-lg border border-emerald-200 bg-white px-3 py-1.5 font-mono text-xs font-bold text-slate-900">
              {revealedKey}
            </code>
            <button
              type="button"
              onClick={() => copyText(revealedKey, "API key")}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white hover:bg-emerald-800"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              Copy
            </button>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-[11px] text-slate-100">
            <Terminal className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <code className="flex-1 overflow-x-auto font-mono">
              curl -H &quot;X-API-Key: {revealedKey}&quot; {API_BASE_URL}
              /external/v1/jobs
            </code>
          </div>
        </div>
      )}

      {/* Keys Table */}
      {isLoading ? (
        <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
      ) : keys.length === 0 ? (
        <p className="text-xs text-slate-500">
          No API keys generated yet. Create one above to integrate HireSphere
          with your external systems.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Key Prefix</th>
                <th className="py-2 pr-3">Scopes</th>
                <th className="py-2 pr-3">Requests</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {keys.map((k) => (
                <tr key={k.id}>
                  <td className="py-2.5 pr-3 font-bold text-slate-800">
                    {k.name}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-600">
                    {k.keyPrefix}
                  </td>
                  <td className="py-2.5 pr-3">
                    <div className="flex flex-wrap gap-1">
                      {k.scopes.map((sc) => (
                        <span
                          key={sc}
                          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700"
                        >
                          {sc}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 font-semibold text-slate-700">
                    {k.requestCount}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        k.revokedAt
                          ? "bg-rose-50 text-rose-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {k.revokedAt ? "REVOKED" : "ACTIVE"}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    {!k.revokedAt ? (
                      <button
                        type="button"
                        onClick={() => setRevokeTarget(k)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3 w-3" /> Revoke
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(revokeTarget)}
        title={`Revoke API key "${revokeTarget?.name ?? ""}"?`}
        description="Any external integration using this key will immediately receive 401 Unauthorized."
        confirmLabel="Yes, Revoke Key"
        variant="danger"
        isLoading={revokeMutation.isPending}
        onConfirm={() => {
          if (revokeTarget) revokeMutation.mutate(revokeTarget.id);
        }}
        onCancel={() => setRevokeTarget(null)}
      />
    </section>
  );
};
