import React from "react";
import { Badge } from "@/components/ui/Badge";
import { STATUS_META, type AppStatus } from "../types";

/** Coloured dot + label. One definition, so list, drawer and dashboard agree. */
export const StatusPill: React.FC<{ status: AppStatus }> = ({ status }) => {
  const meta = STATUS_META[status];
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${meta.dot}`}
        aria-hidden="true"
      />
      <Badge variant={meta.badge}>{meta.label}</Badge>
    </span>
  );
};
