"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MiniTrackMapProps {
  lat: number;
  lng: number;
  color: string;
}

export default function MiniTrackMap({ lat, lng, color }: MiniTrackMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
    });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);

    L.circleMarker([lat, lng], {
      radius: 9,
      color: "#FFFFFF",
      weight: 3,
      fillColor: color,
      fillOpacity: 1,
    }).addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, color]);

  return (
    <div
      ref={containerRef}
      className="h-52 w-full rounded-xl border border-[#E5E7EB]"
      aria-label="Complaint location mini map"
    />
  );
}
