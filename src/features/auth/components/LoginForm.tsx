import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Info,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormField } from "@/components/ui/FormField";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { SocialAuthButtons } from "./SocialAuthButtons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = "email" | "password";

export const LoginForm: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { login, verifyMfaLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    email: false,
    password: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  // Gate 2 state (active only when 2FA is enabled for this account)
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");

  const errors: Record<Field, string | undefined> = {
    email: !email.trim()
      ? "Enter your email address"
      : !EMAIL_RE.test(email.trim())
        ? "Enter a valid email address"
        : undefined,
    password: password ? undefined : "Enter your password",
  };
  const touch = (f: Field) => setTouched((t) => ({ ...t, [f]: true }));
  const shown = (f: Field) => (touched[f] ? errors[f] : undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (errors.email || errors.password) return;

    setIsLoading(true);
    try {
      const res = await login(email.trim(), password);
      if (res.mfaRequired && res.mfaChallengeToken) {
        setMfaToken(res.mfaChallengeToken);
        setMfaCode("");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaToken || !mfaCode.trim()) return;

    setIsLoading(true);
    try {
      await verifyMfaLogin(mfaToken, mfaCode.trim());
    } finally {
      setIsLoading(false);
    }
  };

  if (mfaToken) {
    return (
      <div className="mx-auto w-full max-w-[420px] space-y-6">
        <div className="space-y-1.5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Two-Factor Verification
          </h1>
          <p className="text-sm text-slate-500">
            Enter the 6-digit code from your authenticator app, or one of your
            backup codes.
          </p>
        </div>

        <form onSubmit={handleVerifyMfa} className="space-y-4">
          <FormField label="Authentication code">
            {({ invalid, ...a11y }) => (
              <Input
                {...a11y}
                invalid={invalid}
                type="text"
                autoFocus
                autoComplete="one-time-code"
                placeholder="123456 or A7K9-M2P4"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                disabled={isLoading}
                className="h-12 rounded-xl px-4 text-center font-mono text-base tracking-widest"
              />
            )}
          </FormField>

          <Button
            type="submit"
            size="md"
            disabled={isLoading || !mfaCode.trim()}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
              </>
            ) : (
              <>
                Verify &amp; Sign In <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMfaToken(null);
            setMfaCode("");
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to password login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[420px] space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Welcome back
        </h1>
        <p className="text-sm text-slate-500">
          Enter your email and password to access your account.
        </p>
      </div>

      {searchParams.has("redirect") && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-primary-100 bg-primary-50/60 px-3.5 py-3 text-xs text-primary-800"
        >
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>Please sign in to continue.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField label="Email address" error={shown("email")}>
          {({ invalid, ...a11y }) => (
            <Input
              {...a11y}
              invalid={invalid}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => touch("email")}
              disabled={isLoading}
              className="h-12 rounded-xl px-4 text-sm"
            />
          )}
        </FormField>

        <FormField
          label="Password"
          error={shown("password")}
          labelAction={
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-primary-600 hover:text-primary-700 hover:underline"
            >
              Forgot password?
            </Link>
          }
        >
          {({ invalid, ...a11y }) => (
            <PasswordInput
              {...a11y}
              invalid={invalid}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => touch("password")}
              disabled={isLoading}
              className="h-12 rounded-xl px-4 text-sm"
            />
          )}
        </FormField>

        <Button
          type="submit"
          size="md"
          disabled={isLoading}
          className="mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold shadow-md shadow-primary-600/10 transition-all hover:shadow-lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Signing in...
            </>
          ) : (
            <>
              Sign In <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <SocialAuthButtons mode="login" disabled={isLoading} />

      <p className="pt-2 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          className="font-bold text-primary-600 hover:text-primary-700 hover:underline"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
};
