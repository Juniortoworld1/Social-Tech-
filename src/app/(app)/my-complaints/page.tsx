"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FilePlus2, LayoutGrid, List } from "lucide-react";
import { getMyComplaints } from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { StatusTimeline } from "@/components/StatusTimeline";
import type { Complaint } from "@/lib/mockData";

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  useEffect(() => {
    getMyComplaints()
      .then((data) => setComplaints(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-6 pt-20 pb-16 md:pt-10 lg:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
            Citizen Records
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#111827]">
            My complaints
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Follow real-time progress and SLA timelines on every grievance you
            have submitted.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="View mode"
            className="inline-flex rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              aria-label="Card view"
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium ${
                viewMode === "cards"
                  ? "bg-white text-[#14325C] shadow-sm"
                  : "text-[#4B5563]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.5} />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium ${
                viewMode === "table"
                  ? "bg-white text-[#14325C] shadow-sm"
                  : "text-[#4B5563]"
              }`}
            >
              <List className="h-3.5 w-3.5" strokeWidth={1.5} />
              Table
            </button>
          </div>

          <Link
            href="/report"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#14325C] px-4 text-xs font-medium text-white hover:bg-[#0F2647]"
          >
            <FilePlus2 className="h-4 w-4" strokeWidth={1.5} />
            <span>New report</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-10 text-center text-sm text-[#4B5563]">
          Loading your complaints...
        </div>
      ) : complaints.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-12 text-center">
          <p className="text-base font-semibold text-[#111827]">
            You have not submitted any complaints yet
          </p>
          <p className="mt-1 text-sm text-[#4B5563]">
            Report a civic issue to see its AI priority and live progress here.
          </p>
          <Link
            href="/report"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#14325C] px-5 text-sm font-medium text-white"
          >
            Report an issue
          </Link>
        </div>
      ) : viewMode === "cards" ? (
        <div className="space-y-4">
          {complaints.map((c) => (
            <article
              key={c.id}
              className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.03)]"
            >
              <div className="flex flex-col gap-4 sm:flex-row">
                <img
                  src={getOptimizedImageUrl(c.image_url, 160)}
                  alt={`${c.category} complaint thumbnail`}
                  className="h-28 w-full shrink-0 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] object-cover sm:w-40"
                />

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#14325C]">
                          {c.complaint_id}
                        </span>
                        <span className="text-xs text-[#4B5563]">
                          · {c.category}
                        </span>
                        <span className="text-xs text-[#4B5563]">
                          · {c.area}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-[#111827]">
                        {c.text}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        status={c.status}
                        overdue={c.overdue}
                        priority={c.priority}
                        showUrgency
                      />
                      <PriorityBadge priority={c.priority} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-3">
                    <div className="overflow-x-auto">
                      <StatusTimeline
                        currentStatus={c.status}
                        history={c.status_history}
                        compact
                      />
                    </div>
                    <Link
                      href={`/track/${c.complaint_id}`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#14325C] hover:underline"
                    >
                      <span>Track details</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F7F8FA] text-xs font-semibold text-[#4B5563]">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Category &amp; Area</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {complaints.map((c) => (
                <tr key={c.id} className="hover:bg-[#F7F8FA]/60">
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#14325C]">
                    {c.complaint_id}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[#111827]">{c.category}</p>
                    <p className="text-xs text-[#4B5563]">{c.area}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge
                      status={c.status}
                      overdue={c.overdue}
                      priority={c.priority}
                      showUrgency
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <PriorityBadge priority={c.priority} />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#4B5563]">
                    {c.department}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/track/${c.complaint_id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#14325C] hover:underline"
                    >
                      Track
                      <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
