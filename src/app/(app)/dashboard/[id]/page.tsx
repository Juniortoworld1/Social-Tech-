"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Building2, Check, Cpu, Layers } from "lucide-react";
import { OfficerGuard } from "@/components/OfficerGuard";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { StatusTimeline } from "@/components/StatusTimeline";
import { useAuth } from "@/components/AuthProvider";
import {
  getComplaintById,
  updateComplaintDepartment,
  updateComplaintStatus,
} from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import {
  ALL_DEPARTMENTS,
  type Complaint,
  type ComplaintStatus,
} from "@/lib/mockData";

function OfficerDetailContent() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const { showToast } = useAuth();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<ComplaintStatus>("Submitted");
  const [department, setDepartment] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getComplaintById(id)
      .then((item) => {
        if (item) {
          setComplaint(item);
          setStatus(item.status);
          setDepartment(item.department);
          setNote(item.officer_note || "");
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;
    setSaving(true);
    try {
      let updated = await updateComplaintStatus(
        complaint.complaint_id,
        status,
        note
      );
      if (department && department !== updated.department) {
        updated = await updateComplaintDepartment(
          complaint.complaint_id,
          department
        );
      }
      setComplaint(updated);
      showToast(`Updated ${updated.complaint_id}`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update complaint",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 pt-20 pb-16 md:pt-10">
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-10 text-center text-sm text-[#4B5563]">
          Loading triage detail...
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
          <Link
            href="/dashboard"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#14325C] px-5 text-sm font-medium text-white"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  const breakdown = complaint.priority_breakdown;

  return (
    <div className="mx-auto max-w-6xl px-6 pt-20 pb-16 md:pt-10 lg:px-10">
      <Link
        href="/dashboard"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#14325C] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back to Officer Dashboard
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-6">
        <div>
          <p className="font-mono text-sm font-semibold text-[#14325C]">
            {complaint.complaint_id}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#111827]">
            {complaint.category} · {complaint.area}
          </h1>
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
        {/* Left: Photo, text, AI score breakdown, duplicate review */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F7F8FA]">
            <img
              src={getOptimizedImageUrl(complaint.image_url, 800)}
              alt={`${complaint.category} submitted photo`}
              className="max-h-80 w-full object-cover"
            />
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#111827]">
              Citizen Grievance Text
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">{complaint.text}</p>
          </div>

          {/* AI Analysis Breakdown */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#14325C]">
                <Cpu className="h-4 w-4" strokeWidth={1.5} />
                <span>AI Priority Score Breakdown</span>
              </div>
              <span className="text-lg font-semibold text-[#14325C] tabular-nums">
                {complaint.priority_score} / 100
              </span>
            </div>
            <p className="mt-2 text-sm text-[#111827]">
              {complaint.priority_reason}
            </p>

            <div className="mt-4 space-y-3">
              {[
                { label: "Severity", value: breakdown.severity, max: 40 },
                { label: "Safety Impact", value: breakdown.safetyImpact, max: 25 },
                { label: "SLA Urgency", value: breakdown.slaUrgency, max: 20 },
                {
                  label: "Community Reports",
                  value: breakdown.communityReports,
                  max: 15,
                },
              ].map((row) => (
                <div key={row.label}>
                  <div className="mb-1 flex justify-between text-xs font-medium text-[#4B5563]">
                    <span>{row.label}</span>
                    <span className="tabular-nums">
                      {row.value} / {row.max}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F7F8FA]">
                    <div
                      className="h-full rounded-full bg-[#14325C]"
                      style={{ width: `${(row.value / row.max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Duplicate review */}
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#14325C]">
              <Layers className="h-4 w-4" strokeWidth={1.5} />
              <span>Duplicate Review</span>
            </div>
            <p className="mt-2 text-sm text-[#111827]">
              {complaint.duplicate_of
                ? `Linked as duplicate of ${complaint.duplicate_of}.`
                : complaint.report_count > 1
                ? `Primary cluster record representing ${complaint.report_count} citizen reports.`
                : "No duplicate reports detected within 250m."}
            </p>
          </div>
        </div>

        {/* Right: Officer Controls + Timeline */}
        <div className="space-y-6 lg:col-span-5">
          <form
            onSubmit={handleSaveStatus}
            className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-6"
          >
            <h2 className="text-base font-semibold text-[#111827]">
              Officer Triage Actions
            </h2>

            <div>
              <label
                htmlFor="officer-status"
                className="block text-xs font-medium text-[#4B5563]"
              >
                Update status
              </label>
              <select
                id="officer-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827]"
              >
                <option value="Submitted">Submitted</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="officer-dept"
                className="flex items-center gap-1.5 text-xs font-medium text-[#4B5563]"
              >
                <Building2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Department assignment</span>
              </label>
              <select
                id="officer-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827]"
              >
                {ALL_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="officer-note"
                className="block text-xs font-medium text-[#4B5563]"
              >
                Officer field note
              </label>
              <textarea
                id="officer-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add crew dispatch note or verification details..."
                className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] p-3 text-sm text-[#111827] focus:border-[#14325C]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#14325C] px-5 text-sm font-medium text-white hover:bg-[#0F2647] disabled:opacity-60"
            >
              <Check className="h-4 w-4" strokeWidth={1.5} />
              <span>{saving ? "Saving update..." : "Save triage update"}</span>
            </button>
          </form>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="mb-4 text-sm font-semibold text-[#111827]">
              Audit Timeline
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

export default function OfficerComplaintDetailPage() {
  return (
    <OfficerGuard>
      <OfficerDetailContent />
    </OfficerGuard>
  );
}
