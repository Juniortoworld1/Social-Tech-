"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { getComplaints } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import type { Complaint } from "@/lib/mockData";

export default function TrackLookupPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<Complaint[]>([]);

  useEffect(() => {
    getComplaints().then((all) => setRecent(all.slice(0, 6)));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/track/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-6 pt-20 pb-16 md:pt-10 lg:px-10">
      <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
        Grievance Lookup
      </p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#111827]">
        Track a complaint
      </h1>
      <p className="mt-2 text-sm text-[#4B5563]">
        Enter a complaint reference ID (such as GRV-2026-0001) to view its live
        timeline, SLA target, and AI priority reasoning.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="GRV-2026-0001"
            aria-label="Complaint reference ID"
            className="h-12 w-full rounded-xl border border-[#E5E7EB] bg-white pr-4 pl-10 font-mono text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#14325C]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#14325C] px-6 text-sm font-medium text-white hover:bg-[#0F2647]"
        >
          <span>Track status</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </form>

      <div className="mt-10">
        <h2 className="text-sm font-semibold text-[#111827]">
          Recent citywide complaints
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {recent.map((c) => (
            <Link
              key={c.id}
              href={`/track/${c.complaint_id}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 transition-colors hover:border-[#14325C]/40 hover:bg-[#F7F8FA]"
            >
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-[#14325C]">
                  {c.complaint_id}
                </p>
                <p className="mt-0.5 truncate text-sm font-medium text-[#111827]">
                  {c.category} · {c.area}
                </p>
              </div>
              <StatusBadge status={c.status} overdue={c.overdue} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
