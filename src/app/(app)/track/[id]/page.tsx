"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarClock, Cpu, MapPin } from "lucide-react";
import { getComplaintById, getMarkerColorGroup } from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { StatusTimeline } from "@/components/StatusTimeline";
import type { Complaint } from "@/lib/mockData";

const MiniTrackMap = dynamic(() => import("@/components/MiniTrackMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-52 w-full items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] text-xs text-[#4B5563]">
      Loading mini map...
    </div>
  ),
});

export default function TrackDetailPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getComplaintById(id)
      .then((item) => setComplaint(item))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 pt-20 pb-16 md:pt-10">
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-10 text-center text-sm text-[#4B5563]">
          Loading complaint {id}...
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="mx-auto max-w-3xl px-6 pt-20 pb-16 md:pt-10">
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-[#111827]">
            Complaint not found
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            No complaint matching reference <span className="font-mono">{id}</span> was found.
          </p>
          <Link
            href="/track"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#14325C] px-5 text-sm font-medium text-white"
          >
            Back to lookup
          </Link>
        </div>
      </div>
    );
  }

  const group = getMarkerColorGroup(complaint);
  const pinColor =
    group === "green" ? "#16A34A" : group === "red" ? "#DC2626" : "#F5B301";

  return (
    <div className="mx-auto max-w-5xl px-6 pt-20 pb-16 md:pt-10 lg:px-10">
      <Link
        href="/my-complaints"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#14325C] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back to complaints
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-6">
        <div>
          <p className="font-mono text-sm font-semibold text-[#14325C]">
            {complaint.complaint_id}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
            {complaint.category} issue in {complaint.area}
          </h1>
          <p className="mt-1 text-xs text-[#4B5563]">
            Assigned to {complaint.department} · Reported{" "}
            {new Date(complaint.created_at).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status={complaint.status}
            overdue={complaint.overdue}
            priority={complaint.priority}
            showUrgency
          />
          <PriorityBadge
            priority={complaint.priority}
            score={complaint.priority_score}
          />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left column: Photo, description, AI reason, mini map */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F7F8FA]">
            <img
              src={getOptimizedImageUrl(complaint.image_url, 800)}
              alt={`${complaint.category} grievance evidence`}
              className="max-h-80 w-full object-cover"
            />
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#111827]">
              Citizen Description
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
              {complaint.text}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#14325C]">
              <Cpu className="h-4 w-4" strokeWidth={1.5} />
              <span>AI Priority Reason</span>
            </div>
            <p className="mt-1.5 text-sm text-[#111827]">
              {complaint.priority_reason}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#4B5563]">
              <MapPin className="h-4 w-4 text-[#14325C]" strokeWidth={1.5} />
              <span>
                {complaint.area} ({complaint.lat.toFixed(4)},{" "}
                {complaint.lng.toFixed(4)})
              </span>
            </div>
            <MiniTrackMap
              lat={complaint.lat}
              lng={complaint.lng}
              color={pinColor}
            />
          </div>
        </div>

        {/* Right column: SLA & vertical timeline */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#14325C]">
              <CalendarClock className="h-4 w-4" strokeWidth={1.5} />
              <span>Expected Resolution Time (SLA)</span>
            </div>
            <p className="mt-2 text-lg font-semibold text-[#111827]">
              {complaint.status === "Resolved" && complaint.resolved_at
                ? `Resolved on ${new Date(
                    complaint.resolved_at
                  ).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}`
                : new Date(complaint.sla_due_at).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
            </p>
            <p className="mt-1 text-xs text-[#4B5563]">
              {complaint.overdue
                ? "Target SLA window has elapsed and escalated to department lead."
                : "Tracked automatically under municipal service-level agreement."}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="mb-5 text-sm font-semibold text-[#111827]">
              Resolution Timeline
            </h2>
            <StatusTimeline
              currentStatus={complaint.status}
              history={complaint.status_history}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
