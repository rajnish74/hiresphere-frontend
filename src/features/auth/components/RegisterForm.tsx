import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormField } from "@/components/ui/FormField";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import type { AuthRole } from "../types";
import { RoleSelector } from "./RoleSelector";
import { SocialAuthButtons } from "./SocialAuthButtons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mirrors RegisterRequest.java: name max 100, email max 150, password 8-72.
const NAME_MAX = 100;
const EMAIL_MAX = 150;
const PW_MIN = 8;
const PW_MAX = 72;

type Field = "fullName" | "email" | "password";

export const RegisterForm: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { register } = useAuth();

  // /register?role=recruiter (from "For Employers" links) preselects Employer.
  const [role, setRole] = useState<AuthRole>(
    searchParams.get("role")?.toUpperCase() === "RECRUITER"
      ? "RECRUITER"
      : "CANDIDATE",
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    fullName: false,
    email: false,
    password: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  const name = fullName.trim();
  const mail = email.trim();
  const errors: Record<Field, string | undefined> = {
    fullName: !name
      ? "Enter your full name"
      : name.length > NAME_MAX
        ? `Name must be ${NAME_MAX} characters or fewer`
        : undefined,
    email: !mail
      ? "Enter your email address"
      : !EMAIL_RE.test(mail) || mail.length > EMAIL_MAX
        ? "Enter a valid email address"
        : undefined,
    password: !password
      ? "Create a password"
      : password.length < PW_MIN || password.length > PW_MAX
        ? `Password must be ${PW_MIN}-${PW_MAX} characters`
        : undefined,
  };
  const touch = (f: Field) => setTouched((t) => ({ ...t, [f]: true }));
  const shown = (f: Field) => (touched[f] ? errors[f] : undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ fullName: true, email: true, password: true });
    if (errors.fullName || errors.email || errors.password) return;

    setIsLoading(true);
    try {
      // On success the AuthLayout redirects to the right portal for the role
      // (it used to always go to /dashboard, even for employers).
      await register(name, mail, password, role);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[420px] space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Create your account
        </h1>
        <p className="text-sm text-slate-500">
          {role === "CANDIDATE"
            ? "Build your profile and apply to verified companies."
            : "Set up your company and start hiring."}
        </p>
      </div>

      <RoleSelector role={role} onChange={setRole} disabled={isLoading} />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField label="Full name" error={shown("fullName")}>
          {({ invalid, ...a11y }) => (
            <Input
              {...a11y}
              invalid={invalid}
              autoComplete="name"
              placeholder="Rajnish Kumar"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              onBlur={() => touch("fullName")}
              disabled={isLoading}
              className="h-12 rounded-xl px-4 text-sm"
            />
          )}
        </FormField>

        <FormField
          label={role === "CANDIDATE" ? "Email address" : "Work email"}
          error={shown("email")}
        >
          {({ invalid, ...a11y }) => (
            <Input
              {...a11y}
              invalid={invalid}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={
                role === "CANDIDATE" ? "rajnish@example.com" : "hr@company.com"
              }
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
          hint={`${PW_MIN} to ${PW_MAX} characters`}
          error={shown("password")}
        >
          {({ invalid, ...a11y }) => (
            <PasswordInput
              {...a11y}
              invalid={invalid}
              autoComplete="new-password"
              placeholder="Create a password"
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
              <Loader2 className="h-4 w-4 animate-spin" /> Creating account...
            </>
          ) : (
            <>
              Create account <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <SocialAuthButtons mode="register" role={role} disabled={isLoading} />

      <p className="pt-2 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-bold text-primary-600 hover:text-primary-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};
