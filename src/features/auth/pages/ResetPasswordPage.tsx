import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AuthSideBanner } from "../components/AuthSideBanner";
import { HireSphereLogo } from "@/components/common/HireSphereLogo";
import { authService } from "@/services/authService";
import { ArrowLeft, KeyRound, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [token, setToken] = useState(searchParams.get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token.trim()) {
      toast.warning("Please enter your reset token");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password Too Short", {
        description: "New password must be at least 8 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords Do Not Match", {
        description: "Please confirm your new password correctly.",
      });
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword(token.trim(), newPassword);

      toast.success("Password Updated Successfully!", {
        description: "Please log in with your new password.",
      });

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err: any) {
      const msg =
        err.response?.data?.message || "Invalid or expired reset token.";
      toast.error("Reset Failed", { description: msg });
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
              Create new password
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed font-normal">
              Enter your reset token and choose a new, strong password for your
              account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Reset Token / Code
              </label>
              <Input
                type="text"
                placeholder="Paste token received in email or logs"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="h-12 text-sm px-4 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                New Password (min 8 characters)
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter at least 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-12 text-sm px-4 pr-12 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-1"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Confirm New Password
              </label>
              <Input
                type="password"
                placeholder="Re-type new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
                  <Loader2 className="w-4 h-4 animate-spin" /> Updating
                  Password...
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" /> Reset Password
                </>
              )}
            </Button>
          </form>

          <div className="pt-2 text-center text-sm text-slate-500">
            Remember your credentials?{" "}
            <Link
              to="/login"
              className="font-bold text-primary-600 hover:text-primary-700 hover:underline"
            >
              Back to Sign in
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
