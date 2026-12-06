import React, { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { oauthService, type OAuthProvider } from "@/services/oauthService";
import { getErrorMessage } from "@/lib/errors";

export const OAuthCallbackPage: React.FC = () => {
  const { provider } = useParams<{ provider: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { completeOAuthLogin } = useAuth();
  const calledRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    const oauthError = searchParams.get("error");
    if (oauthError) {
      setError("Sign-in was cancelled or denied. Please try again.");
      return;
    }

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const normalizedProvider = provider?.toLowerCase();

    if (
      (normalizedProvider !== "google" && normalizedProvider !== "github") ||
      !code ||
      !state
    ) {
      setError("Invalid OAuth callback parameters.");
      return;
    }

    const finishLogin = async () => {
      try {
        const data = await oauthService.exchangeCode(
          normalizedProvider as OAuthProvider,
          code,
          state,
        );
        completeOAuthLogin(data.accessToken, data.refreshToken, data.user);
        toast.success(`Signed in as ${data.user.fullName}`);

        if (data.user.role === "ADMIN") {
          navigate("/admin", { replace: true });
        } else if (data.user.role === "RECRUITER") {
          navigate("/recruiter/dashboard", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      } catch (err) {
        setError(getErrorMessage(err, "Could not complete social sign-in."));
      }
    };

    void finishLogin();
  }, [provider, searchParams, navigate, completeOAuthLogin]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-50 p-6">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {error ? (
          <div className="space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h1 className="text-lg font-bold text-slate-900">
                Sign-in failed
              </h1>
              <p className="text-sm text-slate-500">{error}</p>
            </div>
            <Link
              to="/login"
              className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700"
            >
              Back to Sign In
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary-600" />
            <h1 className="text-base font-bold text-slate-900">
              Completing sign-in...
            </h1>
            <p className="text-xs text-slate-500">
              Verifying your account securely with HireSphere.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
