import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { authService } from "@/services/authService";
import { useAuth, type AuthUser } from "@/context/AuthContext";
import { getErrorMessage } from "@/lib/errors";
import { MfaSecurityCard } from "./MfaSecurityCard";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Circle,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

interface SecurityPasswordTabProps {
  user: AuthUser | null;
  onOpenLogoutModal: () => void;
}

// Mirrors ChangePasswordRequest.java: @Size(min = 8, max = 72)
const MIN_LEN = 8;
const MAX_LEN = 72;

type Field = "current" | "next" | "confirm";

export const SecurityPasswordTab: React.FC<SecurityPasswordTabProps> = ({
  user,
  onOpenLogoutModal,
}) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    current: false,
    next: false,
    confirm: false,
  });
  const [saving, setSaving] = useState(false);

  const rules = [
    {
      ok: next.length >= MIN_LEN && next.length <= MAX_LEN,
      text: `${MIN_LEN} to ${MAX_LEN} characters`,
    },
    {
      ok: next.length > 0 && next !== current,
      text: "Different from your current password",
    },
    {
      ok: next.length > 0 && next === confirm,
      text: "Both new passwords match",
    },
  ];

  const errors: Record<Field, string | undefined> = {
    current: current ? undefined : "Enter your current password",
    next: !next
      ? "Enter a new password"
      : next.length < MIN_LEN || next.length > MAX_LEN
        ? `Password must be ${MIN_LEN}-${MAX_LEN} characters`
        : next === current
          ? "New password must be different from the current one"
          : undefined,
    confirm: !confirm
      ? "Re-type your new password"
      : confirm !== next
        ? "Passwords do not match"
        : undefined,
  };

  const touch = (f: Field) => setTouched((t) => ({ ...t, [f]: true }));
  const shown = (f: Field) => (touched[f] ? errors[f] : undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ current: true, next: true, confirm: true });
    if (errors.current || errors.next || errors.confirm) return;

    setSaving(true);
    try {
      await authService.changePassword({
        currentPassword: current,
        newPassword: next,
      });
      // The backend revokes every session on password change ("Please log in
      // again"), so we sign out here instead of leaving a dead session open.
      toast.success("Password updated", {
        description: "Please sign in again with your new password.",
      });
      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      toast.error("Could not change password", {
        description: getErrorMessage(
          err,
          "Check your current password and try again.",
        ),
      });
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <Card className="space-y-6 border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Lock className="h-4 w-4 text-primary-600" />
            Change password
          </h2>
          <p className="text-xs text-slate-500">
            You will be signed out on all devices after changing it.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
          {/* noValidate: we show our own inline errors, not the browser bubble */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <FormField
              label="Current password"
              required
              error={shown("current")}
            >
              {({ invalid, ...a11y }) => (
                <PasswordInput
                  {...a11y}
                  invalid={invalid}
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  onBlur={() => touch("current")}
                  autoComplete="current-password"
                  placeholder="Enter existing password"
                  className="h-11"
                />
              )}
            </FormField>

            <FormField label="New password" required error={shown("next")}>
              {({ invalid, ...a11y }) => (
                <PasswordInput
                  {...a11y}
                  invalid={invalid}
                  value={next}
                  onChange={(e) => setNext(e.target.value)}
                  onBlur={() => touch("next")}
                  autoComplete="new-password"
                  placeholder={`At least ${MIN_LEN} characters`}
                  className="h-11"
                />
              )}
            </FormField>

            <FormField
              label="Confirm new password"
              required
              error={shown("confirm")}
            >
              {({ invalid, ...a11y }) => (
                <PasswordInput
                  {...a11y}
                  invalid={invalid}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  onBlur={() => touch("confirm")}
                  autoComplete="new-password"
                  placeholder="Re-type new password"
                  className="h-11"
                />
              )}
            </FormField>

            <Button
              type="submit"
              disabled={saving}
              className="flex h-11 cursor-pointer items-center gap-2 rounded-xl px-6 text-xs font-bold shadow-xs"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Updating...
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" /> Update password
                </>
              )}
            </Button>
          </form>

          {/* Live checklist: fills the empty right side with something useful */}
          <aside className="h-fit max-w-sm rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
            <p className="text-xs font-bold text-slate-800">
              Password requirements
            </p>
            <ul className="mt-3 space-y-2.5">
              {rules.map((r) => (
                <li
                  key={r.text}
                  className={`flex items-center gap-2 text-xs transition-colors ${
                    r.ok ? "font-medium text-emerald-700" : "text-slate-500"
                  }`}
                >
                  {r.ok ? (
                    <Check className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  )}
                  {r.text}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </Card>

      <MfaSecurityCard />

      <Card className="space-y-4 border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Account security
        </h2>

        <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
          <div className="space-y-1 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <span className="text-[11px] font-semibold text-slate-400">
              Email
            </span>
            <p className="flex items-center gap-1.5 break-all text-xs font-bold text-slate-900">
              {user?.emailVerified ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />{" "}
                  Verified ({user.email})
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />{" "}
                  Not verified yet
                </>
              )}
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <span className="text-[11px] font-semibold text-slate-400">
              This device
            </span>
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Signed in
            </p>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onOpenLogoutModal}
            className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out from this account
          </button>
        </div>
      </Card>
    </div>
  );
};
