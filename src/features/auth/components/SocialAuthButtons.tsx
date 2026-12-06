import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { oauthService, type OAuthProvider } from "@/services/oauthService";
import { getErrorMessage } from "@/lib/errors";

interface SocialAuthButtonsProps {
  role?: "CANDIDATE" | "RECRUITER";
  mode?: "login" | "register";
  disabled?: boolean;
}

export const SocialAuthButtons: React.FC<SocialAuthButtonsProps> = ({
  role = "CANDIDATE",
  mode = "login",
  disabled = false,
}) => {
  const [activeProvider, setActiveProvider] = useState<OAuthProvider | null>(
    null,
  );

  const { data: providers } = useQuery({
    queryKey: ["auth", "oauth", "providers"],
    queryFn: oauthService.getProviders,
    staleTime: 5 * 60_000,
    retry: false,
  });

  if (!providers?.google && !providers?.github) return null;

  const handleOAuth = async (provider: OAuthProvider) => {
    setActiveProvider(provider);
    try {
      const url = await oauthService.getAuthorizeUrl(provider, role);
      if (!url) throw new Error("Missing authorization URL");
      window.location.href = url;
    } catch (err) {
      toast.error("Social login failed", {
        description: getErrorMessage(
          err,
          `Could not start ${provider} sign-in`,
        ),
      });
      setActiveProvider(null);
    }
  };

  const labelPrefix = mode === "register" ? "Sign up with" : "Continue with";
  const isBusy = disabled || activeProvider !== null;

  return (
    <div className="space-y-3">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200" />
        <span className="mx-3 shrink-0 text-xs font-medium text-slate-400">
          or continue with
        </span>
        <div className="flex-grow border-t border-slate-200" />
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {providers.google && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleOAuth("google")}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {activeProvider === "google" ? (
              <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
            ) : (
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.94H1.3v3.09A12 12 0 0 0 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.29 14.3a7.18 7.18 0 0 1 0-4.6V6.61H1.3a12 12 0 0 0 0 10.78l3.99-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.61l3.99 3.09c.94-2.83 3.59-4.95 6.71-4.95z"
                />
              </svg>
            )}
            <span>{labelPrefix === "Sign up with" ? "Google" : "Google"}</span>
          </button>
        )}

        {providers.github && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleOAuth("github")}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {activeProvider === "github" ? (
              <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
            ) : (
              <svg
                className="h-4 w-4 shrink-0 fill-slate-900"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.55v-2.15c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
              </svg>
            )}
            <span>GitHub</span>
          </button>
        )}
      </div>
    </div>
  );
};
