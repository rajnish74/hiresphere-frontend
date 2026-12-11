import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Copy,
  KeyRound,
  Loader2,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import {
  mfaService,
  type MfaSetupData,
  type MfaStatus,
} from "@/services/mfaService";
import { getErrorMessage } from "@/lib/errors";
import { toast } from "sonner";

export const MfaSecurityCard: React.FC = () => {
  const [status, setStatus] = useState<MfaStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [setupData, setSetupData] = useState<MfaSetupData | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [copied, setCopied] = useState(false);

  const [showDisable, setShowDisable] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");
  const [disableCode, setDisableCode] = useState("");

  const loadStatus = async () => {
    try {
      setStatus(await mfaService.getStatus());
    } catch {
      setStatus({ enabled: false, enabledAt: null, remainingBackupCodes: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStatus();
  }, []);

  const handleStartSetup = async () => {
    setBusy(true);
    try {
      setSetupData(await mfaService.setup());
      setVerifyCode("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not start 2FA setup"));
    } finally {
      setBusy(false);
    }
  };

  const handleEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyCode.trim()) return;
    setBusy(true);
    try {
      const codes = await mfaService.enable(verifyCode.trim());
      setBackupCodes(codes);
      setSetupData(null);
      setVerifyCode("");
      await loadStatus();
      toast.success("2FA enabled successfully");
    } catch (err) {
      toast.error(getErrorMessage(err, "Invalid 6-digit code"));
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disablePassword || !disableCode.trim()) return;
    setBusy(true);
    try {
      await mfaService.disable(disablePassword, disableCode.trim());
      setShowDisable(false);
      setDisablePassword("");
      setDisableCode("");
      setBackupCodes(null);
      await loadStatus();
      toast.success("2FA has been disabled");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not disable 2FA"));
    } finally {
      setBusy(false);
    }
  };

  const copyText = (text: string, label: string) => {
    void navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(`${label} copied`);
    setTimeout(() => setCopied(false), 1800);
  };

  if (loading) {
    return (
      <Card className="border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading 2FA status...
        </div>
      </Card>
    );
  }

  return (
    <Card className="space-y-5 border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-primary-600" />
            Two-Factor Authentication (2FA)
          </h2>
          <p className="text-xs text-slate-500">
            Protect your account with Google Authenticator, Microsoft
            Authenticator, or Authy.
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            status?.enabled
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {status?.enabled ? "Enabled" : "Not enabled"}
        </span>
      </div>

      {/* One-time Backup Codes box (shown right after enabling) */}
      {backupCodes && (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-amber-900">
              Save these backup codes now — they won&apos;t be shown again.
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => copyText(backupCodes.join("\n"), "Backup codes")}
              className="h-8 gap-1.5 text-xs"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              Copy all
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {backupCodes.map((c) => (
              <code
                key={c}
                className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-center font-mono text-xs font-semibold text-slate-800"
              >
                {c}
              </code>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setBackupCodes(null)}
            className="cursor-pointer text-xs font-semibold text-amber-800 underline"
          >
            I have saved my backup codes
          </button>
        </div>
      )}

      {/* Not enabled yet -> Start Setup or Scan QR */}
      {!status?.enabled && !setupData && (
        <Button
          type="button"
          onClick={handleStartSetup}
          disabled={busy}
          className="gap-2"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <KeyRound className="h-4 w-4" />
          )}
          Set up 2FA
        </Button>
      )}

      {!status?.enabled && setupData && (
        <div className="grid gap-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-3 shadow-xs">
            <QRCodeSVG value={setupData.otpAuthUri} size={160} />
            <span className="text-[11px] text-slate-500">
              Scan with Authenticator
            </span>
          </div>

          <form onSubmit={handleEnable} className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-700">
                Can&apos;t scan? Enter key manually:
              </p>
              <div className="flex items-center gap-2">
                <code className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-800">
                  {setupData.secret}
                </code>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => copyText(setupData.secret, "Secret key")}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Enter the 6-digit code from your app to confirm
              </label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  className="max-w-[160px] font-mono tracking-widest"
                />
                <Button
                  type="submit"
                  disabled={busy || verifyCode.trim().length < 6}
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Verify & Enable"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSetupData(null)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Enabled state -> Status + Disable form */}
      {status?.enabled && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Unused backup codes remaining:{" "}
            <strong className="text-slate-900">
              {status.remainingBackupCodes}
            </strong>
          </p>

          {!showDisable ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDisable(true)}
              className="gap-2 border-red-200 text-red-600 hover:bg-red-50"
            >
              <ShieldOff className="h-4 w-4" /> Disable 2FA
            </Button>
          ) : (
            <form
              onSubmit={handleDisable}
              className="space-y-3 rounded-xl border border-red-100 bg-red-50/40 p-4"
            >
              <p className="text-xs font-semibold text-red-800">
                Confirm your password and a valid 2FA/backup code to disable:
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <PasswordInput
                  placeholder="Current password"
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                />
                <Input
                  placeholder="6-digit or backup code"
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={busy}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Confirm Disable"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDisable(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Card>
  );
};
