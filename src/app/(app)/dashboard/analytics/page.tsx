"use client";

import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { OfficerGuard } from "@/components/OfficerGuard";
import { getDashboardStats, type DashboardStats } from "@/lib/api";

function AnalyticsContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    getDashboardStats().then(setStats);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-6 pt-20 pb-16 md:pt-10 lg:px-10">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
          Performance &amp; SLA
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#111827]">
          Civic Analytics
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5563]">
            Average Resolution Time
          </p>
          <p className="mt-2 text-3xl font-semibold text-[#14325C] tabular-nums">
            {stats ? `${stats.avgResolutionHours} hrs` : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5563]">SLA Compliance</p>
          <p className="mt-2 text-3xl font-semibold text-[#16A34A] tabular-nums">
            {stats ? `${stats.slaCompliancePct}%` : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5563]">Open Backlog</p>
          <p className="mt-2 text-3xl font-semibold text-[#111827] tabular-nums">
            {stats?.open ?? "—"}
          </p>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-[#E5E7EB] bg-white p-6">
        <h2 className="text-base font-semibold text-[#111827]">
          Department Workload (Open vs Resolved)
        </h2>
        <div className="mt-5 h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats?.byDepartment ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis
                dataKey="department"
                tick={{ fontSize: 11, fill: "#4B5563" }}
              />
              <YAxis tick={{ fontSize: 12, fill: "#4B5563" }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar
                dataKey="open"
                name="Open"
                fill="#14325C"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="resolved"
                name="Resolved"
                fill="#16A34A"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

export default function OfficerAnalyticsPage() {
  return (
    <OfficerGuard>
      <AnalyticsContent />
    </OfficerGuard>
  );
}
