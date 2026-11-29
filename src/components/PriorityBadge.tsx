import React from "react";
import type { ComplaintPriority } from "@/lib/mockData";

interface PriorityBadgeProps {
  priority: ComplaintPriority;
  score?: number;
  className?: string;
}

export function PriorityBadge({
  priority,
  score,
  className = "",
}: PriorityBadgeProps) {
  const style =
    priority === "High"
      ? "border-[#DC2626]/30 bg-[#DC2626]/10 text-[#B91C1C]"
      : priority === "Medium"
      ? "border-[#F5B301]/35 bg-[#F5B301]/10 text-[#926800]"
      : "border-[#E5E7EB] bg-[#F7F8FA] text-[#4B5563]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style} ${className}`}
    >
      <span>{priority} priority</span>
      {typeof score === "number" && (
        <span className="font-semibold tabular-nums">({score})</span>
      )}
    </span>
  );
}
