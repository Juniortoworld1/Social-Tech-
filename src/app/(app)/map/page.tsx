"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Flame,
  LocateFixed,
  Search,
} from "lucide-react";
import { MapComplaintList } from "@/components/MapComplaintList";
import { useAuth } from "@/components/AuthProvider";
import { getMapComplaints } from "@/lib/api";
import type { PublicMapComplaint } from "@/lib/mockData";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#F7F8FA] text-sm text-[#4B5563]">
      Loading city map...
    </div>
  ),
});

type ScopeFilter = "All" | "Mine" | "Open" | "Resolved";

export default function MapPage() {
  const router = useRouter();
  const { showToast } = useAuth();

  const [complaints, setComplaints] = useState<PublicMapComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState<ScopeFilter>("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    null
  );
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  useEffect(() => {
    getMapComplaints()
      .then((data) => setComplaints(data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (scope === "Mine" && !c.is_mine) return false;
      if (scope === "Open" && c.status === "Resolved") return false;
      if (scope === "Resolved" && c.status !== "Resolved") return false;
      if (categoryFilter !== "All" && c.category !== categoryFilter) {
        return false;
      }
      if (priorityFilter !== "All" && c.priority !== priorityFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !c.complaint_id.toLowerCase().includes(q) &&
          !c.text.toLowerCase().includes(q) &&
          !c.area.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [complaints, scope, categoryFilter, priorityFilter, search]);

  const handleSelectMarker = useCallback((c: PublicMapComplaint) => {
    setSelectedId(c.id);
  }, []);

  const handleNavigateTrack = useCallback(
    (complaintId: string) => {
      router.push(`/track/${complaintId}`);
    },
    [router]
  );

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      showToast("Geolocation is unavailable in this browser.", "error");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation([pos.coords.latitude, pos.coords.longitude]);
      },
      () => {
        // Fallback to city center so demo users always see smooth flyTo
        setUserLocation([31.3095, 75.5736]);
        showToast("Centered on Model Town, Jalandhar.");
      }
    );
  };

  return (
    <div className="flex h-screen flex-col bg-white">
      {/* Top filter & legend bar */}
      <header className="shrink-0 border-b border-[#E5E7EB] bg-white px-4 pt-16 pb-3 md:px-6 md:pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-[#111827] sm:text-xl">
              City Grievance Map
            </h1>
            <p className="text-xs text-[#4B5563]">
              Showing {filtered.length} of {complaints.length} citywide reports
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-[#15803D]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
              Resolved
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#926800]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F5B301]" />
              Open / On track
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#B91C1C]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
              High / Overdue
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#14325C]">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#14325C] bg-white" />
              Yours
            </span>
          </div>
        </div>

        {/* Filter controls */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Complaint scope filter"
            className="inline-flex rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-1"
          >
            {(["All", "Mine", "Open", "Resolved"] as ScopeFilter[]).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setScope(item)}
                  className={`min-h-[34px] rounded-lg px-3 text-xs font-medium transition-colors ${
                    scope === item
                      ? "bg-[#14325C] text-white"
                      : "text-[#4B5563] hover:text-[#111827]"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[40px] rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827]"
          >
            <option value="All">All categories</option>
            <option value="Road">Road</option>
            <option value="Garbage">Garbage</option>
            <option value="Drainage">Drainage</option>
            <option value="Streetlight">Streetlight</option>
            <option value="Water">Water</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="min-h-[40px] rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827]"
          >
            <option value="All">All priorities</option>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
          </select>

          <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#4B5563]"
              strokeWidth={1.5}
            />
            <input
              type="search"
              placeholder="Search ID, area, or issue..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white pr-3 pl-8 text-xs text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#14325C]"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHeatmap((v) => !v)}
              aria-pressed={showHeatmap}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors ${
                showHeatmap
                  ? "border-[#14325C] bg-[#14325C] text-white"
                  : "border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F7F8FA]"
              }`}
            >
              <Flame className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Heatmap</span>
            </button>

            <button
              type="button"
              onClick={handleLocateMe}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#14325C] hover:bg-[#F7F8FA]"
            >
              <LocateFixed className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Locate me</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main split: Map + Side list (desktop) / Bottom sheet (mobile) */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Map area */}
        <div className="relative flex-1">
          {loading ? (
            <div className="flex h-full items-center justify-center bg-[#F7F8FA] text-sm text-[#4B5563]">
              Loading city complaints...
            </div>
          ) : (
            <MapView
              complaints={filtered}
              selectedId={selectedId}
              showHeatmap={showHeatmap}
              userLocation={userLocation}
              onSelectMarker={handleSelectMarker}
              onNavigateTrack={handleNavigateTrack}
            />
          )}
        </div>

        {/* Desktop side panel */}
        <aside className="hidden w-[340px] shrink-0 flex-col border-l border-[#E5E7EB] bg-white lg:flex">
          <div className="border-b border-[#E5E7EB] px-4 py-3">
            <p className="text-xs font-semibold tracking-wider text-[#4B5563] uppercase">
              Complaints List ({filtered.length})
            </p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <MapComplaintList
              complaints={filtered}
              selectedId={selectedId}
              onSelect={(c) => setSelectedId(c.id)}
            />
          </div>
        </aside>

        {/* Mobile collapsible bottom sheet */}
        <div
          className={`absolute inset-x-0 bottom-0 z-[500] flex flex-col rounded-t-2xl border-t border-[#E5E7EB] bg-white shadow-[0_-4px_20px_rgba(17,24,39,0.1)] transition-[height] duration-200 lg:hidden ${
            mobileSheetOpen ? "h-[58%]" : "h-14"
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileSheetOpen((v) => !v)}
            className="flex h-14 w-full shrink-0 items-center justify-between px-4 text-sm font-semibold text-[#111827]"
          >
            <span>Complaints List ({filtered.length})</span>
            {mobileSheetOpen ? (
              <ChevronDown className="h-4 w-4 text-[#4B5563]" />
            ) : (
              <ChevronUp className="h-4 w-4 text-[#4B5563]" />
            )}
          </button>
          {mobileSheetOpen && (
            <div className="min-h-0 flex-1 overflow-y-auto border-t border-[#E5E7EB]">
              <MapComplaintList
                complaints={filtered}
                selectedId={selectedId}
                onSelect={(c) => {
                  setSelectedId(c.id);
                  setMobileSheetOpen(false);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
