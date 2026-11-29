"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getMarkerColorGroup } from "@/lib/api";
import type { PublicMapComplaint } from "@/lib/mockData";

export function formatRelativeAge(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const hours = Math.max(1, Math.floor(diffMs / 3_600_000));
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

interface MapComplaintListProps {
  complaints: PublicMapComplaint[];
  selectedId: string | null;
  onSelect: (complaint: PublicMapComplaint) => void;
}

export function MapComplaintList({
  complaints,
  selectedId,
  onSelect,
}: MapComplaintListProps) {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (selectedId && itemRefs.current[selectedId]) {
      itemRefs.current[selectedId]?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [selectedId]);

  if (complaints.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p className="text-sm font-medium text-[#111827]">
          No complaints match your filters
        </p>
        <p className="mt-1 text-xs text-[#4B5563]">
          Try clearing search or changing the status filter.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#E5E7EB]">
      {complaints.map((c) => {
        const group = getMarkerColorGroup(c);
        const isSelected = selectedId === c.id;
        const dotColor =
          group === "green"
            ? "bg-[#16A34A]"
            : group === "red"
            ? "bg-[#DC2626]"
            : "bg-[#F5B301]";
        const statusText =
          group === "green"
            ? "Resolved"
            : c.overdue
            ? `${c.status} · Overdue`
            : c.priority === "High"
            ? `${c.status} · High`
            : c.status;

        return (
          <button
            key={c.id}
            ref={(el) => {
              itemRefs.current[c.id] = el;
            }}
            type="button"
            onClick={() => onSelect(c)}
            className={`block w-full px-4 py-3.5 text-left transition-colors ${
              isSelected
                ? "bg-[#F7F8FA] ring-1 ring-inset ring-[#14325C]/30"
                : "bg-white hover:bg-[#F7F8FA]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-[#111827]">
                  {statusText}
                </span>
                {c.is_mine && (
                  <span className="rounded-full border border-[#14325C] bg-[#14325C]/10 px-2 py-0.5 text-[10px] font-semibold text-[#14325C]">
                    Yours
                  </span>
                )}
              </div>
              <span className="text-xs text-[#4B5563]">
                {formatRelativeAge(c.created_at)}
              </span>
            </div>

            <div className="mt-1.5 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-[#111827]">
                {c.category} ·{" "}
                <span className="font-mono text-xs text-[#4B5563]">
                  {c.complaint_id}
                </span>
              </p>
              <Link
                href={`/track/${c.complaint_id}`}
                onClick={(e) => e.stopPropagation()}
                aria-label={`View details for ${c.complaint_id}`}
                className="inline-flex items-center gap-0.5 text-xs font-medium text-[#14325C] hover:underline"
              >
                <span>Details</span>
                <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
              </Link>
            </div>

            <p className="mt-1 truncate text-xs text-[#4B5563]">{c.area}</p>
          </button>
        );
      })}
    </div>
  );
}
