import React from "react";
import type { ComplaintPriority, ComplaintStatus } from "@/lib/mockData";

interface StatusBadgeProps {
  status: ComplaintStatus;
  overdue?: boolean;
  priority?: ComplaintPriority;
  showUrgency?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  overdue = false,
  priority,
  showUrgency = false,
  className = "",
}: StatusBadgeProps) {
  const isResolved = status === "Resolved";
  const isRed =
    !isResolved &&
    (overdue || (showUrgency && priority === "High"));

  let dotColor = "bg-[#F5B301]";
  let containerStyle =
    "border-[#F5B301]/35 bg-[#F5B301]/10 text-[#926800]";

  if (isResolved) {
    dotColor = "bg-[#16A34A]";
    containerStyle = "border-[#16A34A]/30 bg-[#16A34A]/10 text-[#15803D]";
  } else if (isRed) {
    dotColor = "bg-[#DC2626]";
    containerStyle = "border-[#DC2626]/30 bg-[#DC2626]/10 text-[#B91C1C]";
  }

  const label =
    !isResolved && overdue ? `${status} · Overdue` : status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${containerStyle} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}
