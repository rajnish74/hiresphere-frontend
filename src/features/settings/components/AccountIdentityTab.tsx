import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { candidateService } from "@/services/candidateService";
import { User, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { AuthUser } from "@/context/AuthContext";

interface AccountIdentityTabProps {
  user: AuthUser | null;
  avatarUrl: string | null;
  onRefreshUser: () => Promise<AuthUser | null>;
}

export const AccountIdentityTab: React.FC<AccountIdentityTabProps> = ({
  user,
  avatarUrl,
  onRefreshUser,
}) => {
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [isUpdatingAccount, setIsUpdatingAccount] = useState(false);

  const getInitials = (name: string) => {
    return (
      name
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2) || "HS"
    );
  };

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.warning("Full name cannot be blank");
      return;
    }

    setIsUpdatingAccount(true);
    try {
      await candidateService.updateUserAccount({
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
      });

      await onRefreshUser();
      toast.success("Account Details Saved!");
    } catch (err: any) {
      const msg =
        err.response?.data?.message || "Failed to update account details.";
      toast.error("Update Failed", { description: msg });
    } finally {
      setIsUpdatingAccount(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8 space-y-6 bg-white border-slate-200 shadow-xs animate-in fade-in duration-150">
      <div>
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <User className="w-4 h-4 text-primary-600" />
          Account Identity & Contact Details
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          This information is shared with verified recruiters when submitting
          applications.
        </p>
      </div>

      <form onSubmit={handleUpdateAccount} className="space-y-5 max-w-lg">
        {/* Avatar Snapshot */}
        <div className="flex items-center gap-4 pb-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary-600 to-violet-600 text-white font-black text-lg flex items-center justify-center overflow-hidden shadow-2xs">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{getInitials(fullName || "User")}</span>
            )}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Candidate Avatar</p>
            <p className="text-[11px] text-slate-400">
              Update your photo anytime in the Profile section.
            </p>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Full Name
          </label>
          <Input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="h-11 text-xs"
            required
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Registered Email Address (Primary Identity)
          </label>
          <Input
            type="email"
            value={user?.email || ""}
            disabled
            className="h-11 text-xs bg-slate-50 text-slate-500 cursor-not-allowed"
          />
          <span className="text-[10px] text-slate-400 mt-1 block">
            Email cannot be modified directly to preserve verified application
            integrity.
          </span>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Phone Number (e.g. +91 9876543210)
          </label>
          <Input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 9876543210"
            className="h-11 text-xs"
          />
        </div>

        <Button
          type="submit"
          disabled={isUpdatingAccount}
          className="h-11 px-6 text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-2"
        >
          {isUpdatingAccount ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Saving Changes...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> Save Account Information
            </>
          )}
        </Button>
      </form>
    </Card>
  );
};
