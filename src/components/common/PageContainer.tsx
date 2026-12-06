import React from "react";

/**
 * Every portal page wraps its content in this, so all pages share the same
 * max width, left edge and bottom padding (Settings used to be narrower).
 */
export const PageContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => (
  <div className={`mx-auto w-full max-w-7xl space-y-6 pb-16 ${className}`}>
    {children}
  </div>
);
