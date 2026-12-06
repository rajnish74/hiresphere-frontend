import React from "react";

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = "",
  ...props
}) => (
  <div
    className={`bg-white rounded-xl border border-slate-100 shadow-xs p-5 ${className}`}
    {...props}
  >
    {children}
  </div>
);
