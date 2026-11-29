"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface ReportPinMapProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

export default function ReportPinMap({
  lat,
  lng,
  onChange,
}: ReportPinMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 14,
      zoomControl: true,
    });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: "",
      iconSize: [28, 36],
      iconAnchor: [14, 36],
      html: `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 1C6.8 1 1 6.8 1 14C1 23.8 14 35 14 35C14 35 27 23.8 27 14C27 6.8 21.2 1 14 1Z" fill="#14325C" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="14" cy="14" r="4.5" fill="#FFFFFF"/>
      </svg>`,
    });

    const marker = L.marker([lat, lng], {
      draggable: true,
      icon: pinIcon,
    }).addTo(map);
    markerRef.current = marker;

    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      onChange(Number(pos.lat.toFixed(5)), Number(pos.lng.toFixed(5)));
    });

    map.on("click", (e: L.LeafletMouseEvent) => {
      const nextLat = Number(e.latlng.lat.toFixed(5));
      const nextLng = Number(e.latlng.lng.toFixed(5));
      marker.setLatLng([nextLat, nextLng]);
      onChange(nextLat, nextLng);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      const current = markerRef.current.getLatLng();
      if (
        Math.abs(current.lat - lat) > 0.00001 ||
        Math.abs(current.lng - lng) > 0.00001
      ) {
        markerRef.current.setLatLng([lat, lng]);
        mapRef.current.panTo([lat, lng]);
      }
    }
  }, [lat, lng]);

  return (
    <div
      ref={containerRef}
      className="h-64 w-full rounded-xl border border-[#E5E7EB]"
      aria-label="Interactive pin selector map"
    />
  );
}
