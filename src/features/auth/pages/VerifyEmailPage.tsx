import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { HireSphereLogo } from "@/components/common/HireSphereLogo";
import { authService } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import {
  Mail,
  RotateCw,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export const VerifyEmailPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, logout, refreshUser } = useAuth();

  // URL me token ho to auto-fill (jaise email link se aane par: /verify-email?token=xyz)
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      toast.warning("Please enter your verification token");
      return;
    }

    setIsVerifying(true);
    try {
      await authService.verifyEmail(token.trim());

      // Update local storage user state to emailVerified = true
      await refreshUser();

      toast.success("Email Verified Successfully!", {
        description:
          "Your account is now fully active. Redirecting to dashboard...",
      });

      setTimeout(() => {
        navigate("/dashboard");
      }, 1200);
    } catch (err: any) {
      const msg =
        err.response?.data?.message || "Invalid or expired verification token.";
      toast.error("Verification Failed", { description: msg });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      await authService.resendVerification();
      toast.success("Verification Email Sent!", {
        description: `We have sent a fresh verification link to ${user?.email || "your email"}.`,
      });
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        "Too many requests. Please wait a moment.";
      toast.error("Failed to Resend", { description: msg });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Header */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        <HireSphereLogo size="md" />
        <button
          onClick={logout}
          className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
        >
          Sign out
        </button>
      </div>

      {/* Center Verification Card */}
      <div className="w-full max-w-md mx-auto my-auto">
        <Card className="p-8 sm:p-10 shadow-xl border-slate-200 text-center space-y-6 bg-white">
          {/* Animated Mail Icon */}
          <div className="w-16 h-16 rounded-2xl bg-primary-50 border border-primary-100 text-primary-600 flex items-center justify-center mx-auto shadow-xs">
            <Mail className="w-8 h-8 animate-bounce duration-1000" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Verify your email address
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              We have sent a verification code to <br />
              <strong className="text-slate-800">
                {user?.email || "your registered email"}
              </strong>
            </p>
          </div>

          {/* Verification Form */}
          <form onSubmit={handleVerify} className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5 text-left">
                Verification Token / Code
              </label>
              <Input
                placeholder="Paste the verification token from your email"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="h-12 text-xs text-center font-mono tracking-wider border-slate-200 focus:ring-2 focus:ring-primary-500"
                required
                disabled={isVerifying}
              />
            </div>

            <Button
              type="submit"
              size="md"
              disabled={isVerifying}
              className="w-full h-12 text-xs font-bold rounded-xl shadow-md shadow-primary-600/10 cursor-pointer flex items-center justify-center gap-2"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Verifying
                  Account...
                </>
              ) : (
                <>
                  Verify & Access Dashboard <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          {/* Resend Action */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <p className="text-xs text-slate-400">
              Didn't receive the email? Check spam folder or
            </p>
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="text-xs font-bold text-primary-600 hover:text-primary-700 hover:underline flex items-center justify-center gap-1.5 mx-auto cursor-pointer disabled:opacity-50"
            >
              <RotateCw
                className={`w-3.5 h-3.5 ${isResending ? "animate-spin" : ""}`}
              />
              <span>Resend Verification Email</span>
            </button>
          </div>
        </Card>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-slate-400 pt-4">
        © 2026 HireSphere Inc. All rights reserved.
      </div>
    </div>
  );
};
