import React from "react";
import { Check, Clock } from "lucide-react";
import type { ComplaintStatus, StatusHistoryEntry } from "@/lib/mockData";

const ORDERED_STEPS: ComplaintStatus[] = [
  "Submitted",
  "Assigned",
  "In Progress",
  "Resolved",
];

interface StatusTimelineProps {
  currentStatus: ComplaintStatus;
  history: StatusHistoryEntry[];
  compact?: boolean;
}

export function StatusTimeline({
  currentStatus,
  history,
  compact = false,
}: StatusTimelineProps) {
  const currentIdx = ORDERED_STEPS.indexOf(currentStatus);

  if (compact) {
    return (
      <ol
        aria-label="Complaint progress"
        className="flex items-center gap-1.5 text-xs"
      >
        {ORDERED_STEPS.map((step, idx) => {
          const done = idx <= currentIdx;
          const isResolvedDone = step === "Resolved" && done;
          return (
            <li key={step} className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium ${
                  isResolvedDone
                    ? "bg-[#16A34A]/10 text-[#15803D]"
                    : done
                    ? "bg-[#14325C]/10 text-[#14325C]"
                    : "bg-[#F7F8FA] text-[#4B5563]"
                }`}
              >
                {done ? (
                  <Check className="h-3 w-3" strokeWidth={2} />
                ) : (
                  <Clock className="h-3 w-3" strokeWidth={1.5} />
                )}
                {step}
              </span>
              {idx < ORDERED_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-px w-3 ${
                    idx < currentIdx ? "bg-[#14325C]" : "bg-[#E5E7EB]"
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol className="relative space-y-5 border-l border-[#E5E7EB] pl-6">
      {ORDERED_STEPS.map((step, idx) => {
        const entry = [...history].reverse().find((h) => h.status === step);
        const isDone = idx <= currentIdx;
        const isResolved = step === "Resolved" && isDone;

        return (
          <li key={step} className="relative">
            <span
              aria-hidden="true"
              className={`absolute -left-[33px] flex h-5 w-5 items-center justify-center rounded-full border ${
                isResolved
                  ? "border-[#16A34A] bg-[#16A34A] text-white"
                  : isDone
                  ? "border-[#14325C] bg-[#14325C] text-white"
                  : "border-[#E5E7EB] bg-white text-[#4B5563]"
              }`}
            >
              {isDone ? (
                <Check className="h-3 w-3" strokeWidth={2} />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-[#D1D5DB]" />
              )}
            </span>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className={`text-sm font-semibold ${
                  isDone ? "text-[#111827]" : "text-[#4B5563]"
                }`}
              >
                {step}
              </p>
              {entry && (
                <time className="text-xs text-[#4B5563]">
                  {new Date(entry.timestamp).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
              )}
            </div>

            {entry ? (
              <div className="mt-1 space-y-0.5">
                <p className="text-sm text-[#4B5563]">{entry.note}</p>
                <p className="text-xs text-[#4B5563]/80">By {entry.actor}</p>
              </div>
            ) : (
              <p className="mt-1 text-xs text-[#4B5563]">Pending stage</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
