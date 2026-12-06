import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AuthSideBanner } from "../components/AuthSideBanner";
import { HireSphereLogo } from "@/components/common/HireSphereLogo";
import { authService } from "@/services/authService";
import { ArrowLeft, ArrowRight, Mail, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.warning("Please enter your email address");
      return;
    }

    setIsLoading(true);
    try {
      await authService.forgotPassword(email.trim());
      setIsSubmitted(true);
      toast.success("Reset Request Dispatched", {
        description:
          "If an account exists for this email, a reset token has been generated.",
      });
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        "Failed to process password reset request.";
      toast.error("Request Failed", { description: msg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex bg-white overflow-hidden">
      <div className="w-full lg:w-1/2 h-full flex flex-col justify-between p-8 sm:p-12 overflow-y-auto">
        <Link to="/" className="w-fit">
          <HireSphereLogo size="md" />
        </Link>

        <div className="my-auto py-6 w-full max-w-[420px] mx-auto space-y-6">
          <div className="space-y-1.5">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-primary-600 transition-colors mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Reset your password
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed font-normal">
              Enter your registered account email. We'll generate a secure
              password reset token for your account.
            </p>
          </div>

          {isSubmitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-4 animate-in fade-in">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-2xs">
                <Mail className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">
                  Password Reset Token Generated
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  If an account is associated with <strong>{email}</strong>,
                  check your email or server logs for the recovery token.
                </p>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Button
                  onClick={() => navigate(`/reset-password`)}
                  className="w-full h-11 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Enter Reset Token</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 text-center py-1 cursor-pointer"
                >
                  Try another email address
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">
                  Email address
                </label>
                <Input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 text-sm px-4 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                  required
                  disabled={isLoading}
                />
              </div>

              <Button
                type="submit"
                size="md"
                disabled={isLoading}
                className="w-full h-12 text-sm font-semibold rounded-xl mt-2 shadow-md shadow-primary-600/10 hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Sending Link...
                  </>
                ) : (
                  <>
                    Send Reset Link <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          <div className="pt-2 text-center text-sm text-slate-500">
            Remember your password?{" "}
            <Link
              to="/login"
              className="font-bold text-primary-600 hover:text-primary-700 hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>

        <div className="text-xs text-slate-400 flex items-center justify-between pt-4 border-t border-slate-100">
          <span>© 2026 HireSphere</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-600">
              Privacy
            </a>
            <a href="#" className="hover:text-slate-600">
              Terms
            </a>
          </div>
        </div>
      </div>

      <AuthSideBanner />
    </div>
  );
};
