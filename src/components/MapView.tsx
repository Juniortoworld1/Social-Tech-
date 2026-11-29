"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MarkerClusterGroup } from "leaflet.markercluster";
import { getMarkerColorGroup } from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import type { PublicMapComplaint } from "@/lib/mockData";
import { formatRelativeAge } from "./MapComplaintList";

interface MapViewProps {
  complaints: PublicMapComplaint[];
  selectedId: string | null;
  showHeatmap: boolean;
  userLocation: [number, number] | null;
  onSelectMarker: (complaint: PublicMapComplaint) => void;
  onNavigateTrack: (complaintId: string) => void;
}

interface TaggedMarker extends L.Marker {
  _urgencyRank?: number;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function MapView({
  complaints,
  selectedId,
  showHeatmap,
  userLocation,
  onSelectMarker,
  onNavigateTrack,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const clusterGroupRef = useRef<MarkerClusterGroup | null>(null);
  const heatLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);
  const markerByIdRef = useRef<Record<string, TaggedMarker>>({});

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [31.319, 75.576],
      zoom: 13,
      zoomControl: true,
    });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const clusterGroup = new MarkerClusterGroup({
      maxClusterRadius: 48,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      iconCreateFunction: (cluster) => {
        const children = cluster.getAllChildMarkers() as TaggedMarker[];
        let maxRank = 1;
        for (const child of children) {
          if ((child._urgencyRank ?? 1) > maxRank) {
            maxRank = child._urgencyRank ?? 1;
          }
        }
        const bg =
          maxRank === 3 ? "#DC2626" : maxRank === 2 ? "#F5B301" : "#16A34A";
        const textCol = maxRank === 2 ? "#111827" : "#FFFFFF";
        const count = cluster.getChildCount();

        return L.divIcon({
          className: "",
          iconSize: [38, 38],
          iconAnchor: [19, 19],
          html: `<div style="
            width:38px;height:38px;border-radius:9999px;
            background:${bg};color:${textCol};
            border:3px solid #FFFFFF;
            box-shadow:0 2px 8px rgba(17,24,39,0.22);
            display:flex;align-items:center;justify-content:center;
            font-size:12px;font-weight:700;
          ">${count}</div>`,
        });
      },
    });

    clusterGroupRef.current = clusterGroup;
    map.addLayer(clusterGroup as unknown as L.Layer);

    const heatLayer = L.layerGroup().addTo(map);
    heatLayerRef.current = heatLayer;

    // Handle popup "View details" button clicks via event delegation
    const handlePopupClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest("[data-track-id]") as HTMLElement | null;
      if (btn) {
        const cid = btn.getAttribute("data-track-id");
        if (cid) {
          onNavigateTrack(cid);
        }
      }
    };
    const mapEl = containerRef.current;
    mapEl.addEventListener("click", handlePopupClick);

    return () => {
      mapEl.removeEventListener("click", handlePopupClick);
      map.remove();
      mapRef.current = null;
      clusterGroupRef.current = null;
      heatLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync markers and optional heatmap circles when complaints or showHeatmap change
  useEffect(() => {
    const clusterGroup = clusterGroupRef.current;
    const heatLayer = heatLayerRef.current;
    if (!clusterGroup || !heatLayer) return;

    clusterGroup.clearLayers();
    heatLayer.clearLayers();
    markerByIdRef.current = {};

    complaints.forEach((c) => {
      const group = getMarkerColorGroup(c);
      const rank = group === "red" ? 3 : group === "yellow" ? 2 : 1;
      const fill =
        group === "red" ? "#DC2626" : group === "yellow" ? "#F5B301" : "#16A34A";

      if (showHeatmap) {
        L.circle([c.lat, c.lng], {
          radius: group === "red" ? 320 : group === "yellow" ? 240 : 160,
          stroke: false,
          fillColor: fill,
          fillOpacity: group === "red" ? 0.3 : group === "yellow" ? 0.22 : 0.14,
        }).addTo(heatLayer);
      }

      const ringStyle = c.is_mine
        ? "border:3px solid #14325C;box-shadow:0 0 0 2px #FFFFFF, 0 2px 6px rgba(20,50,92,0.35);"
        : "border:2.5px solid #FFFFFF;box-shadow:0 2px 6px rgba(17,24,39,0.25);";

      const icon = L.divIcon({
        className: "",
        iconSize: [20, 20],
        iconAnchor: [10, 10],
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:${fill};${ringStyle}"></div>`,
      });

      const marker = L.marker([c.lat, c.lng], { icon }) as TaggedMarker;
      marker._urgencyRank = rank;

      const statusLabel =
        group === "green"
          ? "Resolved"
          : c.overdue
          ? `${c.status} · Overdue`
          : c.status;
      const thumbUrl = escapeHtml(getOptimizedImageUrl(c.image_url, 160));
      const yoursPill = c.is_mine
        ? `<span style="display:inline-block;margin-left:6px;padding:1px 7px;border-radius:9999px;border:1px solid #14325C;color:#14325C;font-size:10px;font-weight:600;">Yours</span>`
        : "";

      marker.bindPopup(`
        <div style="font-family:Inter,sans-serif;background:#FFFFFF;">
          <img src="${thumbUrl}" alt="${escapeHtml(c.category)} issue photo" style="width:100%;height:110px;object-fit:cover;display:block;background:#F7F8FA;" />
          <div style="padding:12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <span style="font-size:11px;font-weight:600;color:#14325C;">${escapeHtml(c.complaint_id)}${yoursPill}</span>
              <span style="font-size:11px;color:#4B5563;">${escapeHtml(formatRelativeAge(c.created_at))}</span>
            </div>
            <p style="margin:6px 0 2px;font-size:13px;font-weight:600;color:#111827;">${escapeHtml(c.category)} · ${escapeHtml(c.area)}</p>
            <p style="margin:0 0 8px;font-size:11px;color:#4B5563;">${escapeHtml(c.department)}</p>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px;">
              <span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:#111827;">
                <span style="width:7px;height:7px;border-radius:9999px;background:${fill};display:inline-block;"></span>
                ${escapeHtml(statusLabel)}
              </span>
              <span style="font-size:11px;font-weight:500;color:#4B5563;">${escapeHtml(c.priority)} priority</span>
            </div>
            <button type="button" data-track-id="${escapeHtml(c.complaint_id)}" style="width:100%;min-height:36px;border-radius:8px;background:#14325C;color:#FFFFFF;font-size:12px;font-weight:500;border:none;cursor:pointer;">
              View details
            </button>
          </div>
        </div>
      `);

      marker.on("click", () => {
        onSelectMarker(c);
      });

      markerByIdRef.current[c.id] = marker;
      clusterGroup.addLayer(marker);
    });
  }, [complaints, showHeatmap, onSelectMarker, onNavigateTrack]);

  // Fly to selected complaint and open popup
  useEffect(() => {
    if (!selectedId || !mapRef.current || !clusterGroupRef.current) return;
    const marker = markerByIdRef.current[selectedId];
    if (!marker) return;

    clusterGroupRef.current.zoomToShowLayer(marker, () => {
      mapRef.current?.flyTo(marker.getLatLng(), Math.max(mapRef.current.getZoom(), 15), {
        duration: 0.5,
      });
      marker.openPopup();
    });
  }, [selectedId]);

  // Locate-me ring
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userLocation) return;
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }
    const locMarker = L.circleMarker(userLocation, {
      radius: 8,
      color: "#14325C",
      weight: 3,
      fillColor: "#FFFFFF",
      fillOpacity: 1,
    })
      .addTo(map)
      .bindPopup("Your current location");
    userMarkerRef.current = locMarker;
    map.flyTo(userLocation, 15, { duration: 0.6 });
  }, [userLocation]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label="City grievance map"
    />
  );
}
