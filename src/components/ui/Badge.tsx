import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "in-review" | "shortlisted" | "interview" | "offer" | "hired" | "rejected" | "default";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "default",
  className = "",
}) => {
  const variants = {
    default: "bg-slate-100 text-slate-700 border-slate-200",
    "in-review": "bg-blue-50 text-blue-600 border-blue-200",
    shortlisted: "bg-emerald-50 text-emerald-600 border-emerald-200",
    interview: "bg-purple-50 text-purple-600 border-purple-200",
    offer: "bg-amber-50 text-amber-700 border-amber-200",
    hired: "bg-emerald-600 text-white border-emerald-600",
    rejected: "bg-rose-50 text-rose-600 border-rose-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
