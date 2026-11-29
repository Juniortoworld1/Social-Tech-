"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, Search } from "lucide-react";
import { OfficerGuard } from "@/components/OfficerGuard";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import {
  getComplaints,
  getDashboardStats,
  type DashboardStats,
} from "@/lib/api";
import type { Complaint } from "@/lib/mockData";

function DashboardContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([getDashboardStats(), getComplaints()]).then(([st, list]) => {
      setStats(st);
      setComplaints(list);
    });
  }, []);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (categoryFilter !== "All" && c.category !== categoryFilter) {
        return false;
      }
      if (priorityFilter !== "All" && c.priority !== priorityFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          c.complaint_id.toLowerCase().includes(q) ||
          c.area.toLowerCase().includes(q) ||
          c.text.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [complaints, statusFilter, categoryFilter, priorityFilter, search]);

  return (
    <div className="mx-auto max-w-7xl px-6 pt-20 pb-16 md:pt-10 lg:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
            Municipal Command
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#111827]">
            Officer Dashboard
          </h1>
        </div>
        <Link
          href="/dashboard/analytics"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-4 text-xs font-medium text-[#14325C] hover:bg-[#F7F8FA]"
        >
          <span>Full analytics</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5563]">Total complaints</p>
          <p className="mt-2 text-3xl font-semibold text-[#111827] tabular-nums">
            {stats?.total ?? "—"}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5563]">Resolved</p>
          <p className="mt-2 text-3xl font-semibold text-[#16A34A] tabular-nums">
            {stats?.resolved ?? "—"}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5563]">
            High priority / Overdue
          </p>
          <p className="mt-2 text-3xl font-semibold text-[#DC2626] tabular-nums">
            {stats?.highPriorityOrOverdue ?? "—"}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5563]">SLA compliance</p>
          <p className="mt-2 text-3xl font-semibold text-[#14325C] tabular-nums">
            {stats ? `${stats.slaCompliancePct}%` : "—"}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
          <h2 className="text-base font-semibold text-[#111827]">
            Complaints by Category
          </h2>
          <p className="text-xs text-[#4B5563]">
            Total reported vs resolved across civic categories
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.byCategory ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: "#4B5563" }} />
                <YAxis tick={{ fontSize: 12, fill: "#4B5563" }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="total" name="Total" fill="#14325C" radius={[6, 6, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#16A34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
          <h2 className="text-base font-semibold text-[#111827]">
            7-Day Intake vs Resolution
          </h2>
          <p className="text-xs text-[#4B5563]">
            Daily civic ticket throughput
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.weeklyTrend ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#4B5563" }} />
                <YAxis tick={{ fontSize: 12, fill: "#4B5563" }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="submitted"
                  name="Submitted"
                  stroke="#14325C"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Filterable queue table */}
      <section className="mt-8 rounded-2xl border border-[#E5E7EB] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] p-5">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">
              Priority Grievance Queue ({filtered.length})
            </h2>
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
                placeholder="Search ID or area..."
                className="h-10 rounded-xl border border-[#E5E7EB] pr-3 pl-8 text-xs text-[#111827] focus:border-[#14325C]"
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
              aria-label="Filter category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827]"
            >
              <option value="All">All categories</option>
              <option value="Road">Road</option>
              <option value="Garbage">Garbage</option>
              <option value="Drainage">Drainage</option>
              <option value="Streetlight">Streetlight</option>
              <option value="Water">Water</option>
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

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F7F8FA] text-xs font-semibold text-[#4B5563]">
                <th className="px-4 py-3">Complaint</th>
                <th className="px-4 py-3">Area</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-right">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filtered.slice(0, 15).map((c) => (
                <tr key={c.id} className="hover:bg-[#F7F8FA]/70">
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-semibold text-[#14325C]">
                      {c.complaint_id}
                    </p>
                    <p className="text-xs text-[#4B5563]">{c.category}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#111827]">
                    {c.area}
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
                    <PriorityBadge
                      priority={c.priority}
                      score={c.priority_score}
                    />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#4B5563]">
                    {c.department}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/dashboard/${c.complaint_id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#14325C] hover:underline"
                    >
                      Triage
                      <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function OfficerDashboardPage() {
  return (
    <OfficerGuard>
      <DashboardContent />
    </OfficerGuard>
  );
}
