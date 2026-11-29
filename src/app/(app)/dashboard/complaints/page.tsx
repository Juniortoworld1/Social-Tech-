"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { OfficerGuard } from "@/components/OfficerGuard";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { getComplaints } from "@/lib/api";
import type { Complaint } from "@/lib/mockData";

function AllComplaintsContent() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  useEffect(() => {
    getComplaints().then(setComplaints);
  }, []);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (priorityFilter !== "All" && c.priority !== priorityFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          c.complaint_id.toLowerCase().includes(q) ||
          c.text.toLowerCase().includes(q) ||
          c.area.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [complaints, search, statusFilter, priorityFilter]);

  return (
    <div className="mx-auto max-w-7xl px-6 pt-20 pb-16 md:pt-10 lg:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
            Officer Registry
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#111827]">
            All complaints ({filtered.length})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#4B5563]"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, text, department..."
              className="h-10 w-60 rounded-xl border border-[#E5E7EB] pr-3 pl-8 text-xs text-[#111827] focus:border-[#14325C]"
            />
          </div>
          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827]"
          >
            <option value="All">All statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
          <select
            aria-label="Filter priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827]"
          >
            <option value="All">All priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F7F8FA] text-xs font-semibold text-[#4B5563]">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Issue Summary</th>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Reports</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#F7F8FA]/60">
                <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#14325C]">
                  {c.complaint_id}
                </td>
                <td className="max-w-xs px-4 py-3.5">
                  <p className="font-medium text-[#111827]">{c.category}</p>
                  <p className="truncate text-xs text-[#4B5563]">{c.text}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-[#4B5563]">{c.area}</td>
                <td className="px-4 py-3.5">
                  <StatusBadge
                    status={c.status}
                    overdue={c.overdue}
                    priority={c.priority}
                    showUrgency
                  />
                </td>
                <td className="px-4 py-3.5">
                  <PriorityBadge
                    priority={c.priority}
                    score={c.priority_score}
                  />
                </td>
                <td className="px-4 py-3.5 text-xs font-medium text-[#111827] tabular-nums">
                  {c.report_count}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Link
                    href={`/dashboard/${c.complaint_id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#14325C] hover:underline"
                  >
                    Open
                    <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function OfficerAllComplaintsPage() {
  return (
    <OfficerGuard>
      <AllComplaintsContent />
    </OfficerGuard>
  );
}
