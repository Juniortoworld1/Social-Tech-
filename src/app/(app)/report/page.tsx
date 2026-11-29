"use client";

import React, { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  LocateFixed,
  MapPin,
  Mic,
  MicOff,
} from "lucide-react";
import { PhotoUpload } from "@/components/PhotoUpload";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { useAuth } from "@/components/AuthProvider";
import { createComplaint } from "@/lib/api";
import type { UploadResult } from "@/lib/cloudinary";
import type { Complaint } from "@/lib/mockData";

const ReportPinMap = dynamic(() => import("@/components/ReportPinMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 w-full items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] text-sm text-[#4B5563]">
      Loading interactive map...
    </div>
  ),
});

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function ReportPage() {
  const { showToast } = useAuth();
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<UploadResult | null>(null);
  const [lat, setLat] = useState(31.3095);
  const [lng, setLng] = useState(75.5736);
  const [area, setArea] = useState("Model Town, Jalandhar");
  const [geocoding, setGeocoding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Complaint | null>(null);
  const [listening, setListening] = useState(false);

  const geocodeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const reverseGeocodeDebounced = useCallback(
    (nextLat: number, nextLng: number) => {
      if (geocodeTimerRef.current) {
        clearTimeout(geocodeTimerRef.current);
      }
      geocodeTimerRef.current = setTimeout(async () => {
        setGeocoding(true);
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${nextLat}&lon=${nextLng}`,
            { headers: { Accept: "application/json" } }
          );
          if (res.ok) {
            const data = (await res.json()) as {
              address?: {
                suburb?: string;
                neighbourhood?: string;
                road?: string;
                city?: string;
                town?: string;
              };
              display_name?: string;
            };
            const addr = data.address;
            const formatted =
              [
                addr?.neighbourhood || addr?.suburb || addr?.road,
                addr?.city || addr?.town || "Jalandhar",
              ]
                .filter(Boolean)
                .join(", ") ||
              data.display_name?.split(",").slice(0, 2).join(", ");
            if (formatted) {
              setArea(formatted);
            }
          }
        } catch {
          setArea(`Ward Sector (${nextLat.toFixed(4)}, ${nextLng.toFixed(4)})`);
        } finally {
          setGeocoding(false);
        }
      }, 650);
    },
    []
  );

  const handlePinChange = (nextLat: number, nextLng: number) => {
    setLat(nextLat);
    setLng(nextLng);
    reverseGeocodeDebounced(nextLat, nextLng);
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      showToast("Geolocation is not supported in this browser.", "error");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(5));
        const nextLng = Number(pos.coords.longitude.toFixed(5));
        handlePinChange(nextLat, nextLng);
        showToast("Location pin updated to your current GPS position.", "success");
      },
      () => {
        showToast(
          "Could not access GPS location. You can drag the pin manually.",
          "error"
        );
      }
    );
  };

  const toggleVoiceInput = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      showToast(
        "Voice dictation is not supported in this browser. Please type your description.",
        "error"
      );
      return;
    }

    const recognition = new SpeechCtor();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || "";
      if (transcript) {
        setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => {
      setListening(false);
      showToast("Voice recognition stopped.", "error");
    };
    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (text.trim().length < 10) {
      setError("Please describe the issue in at least 10 characters.");
      return;
    }

    const effectivePhoto: UploadResult = photo ?? {
      secure_url: "/mock-issues/road.svg",
      public_id: "grievances/mock-default",
    };

    if (!photo) {
      showToast("Please upload a photo or use the attached placeholder.");
    }

    setSubmitting(true);
    try {
      const created = await createComplaint({
        text: text.trim(),
        image_url: effectivePhoto.secure_url,
        image_public_id: effectivePhoto.public_id,
        lat,
        lng,
        area: area.trim() || "Jalandhar Municipal Limit",
      });
      setResult(created);
      showToast(`Complaint ${created.complaint_id} submitted!`, "success");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 pt-20 pb-16 md:pt-10 lg:px-10">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
          New Grievance
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#111827]">
          Report a civic issue
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          Add photo evidence, pinpoint the location, and describe what needs
          repair. Our AI triage assigns priority and department automatically.
        </p>
      </div>

      {result ? (
        <div className="space-y-6 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-xs font-medium text-[#4B5563]">
                  AI Triage Result
                </p>
                <h2 className="text-xl font-semibold text-[#111827]">
                  {result.complaint_id}
                </h2>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={result.status} />
              <PriorityBadge
                priority={result.priority}
                score={result.priority_score}
              />
            </div>
          </div>

          {result.duplicate_of && (
            <div className="flex items-start gap-3 rounded-xl border border-[#14325C]/25 bg-[#F7F8FA] p-4">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#14325C]"
                strokeWidth={1.5}
              />
              <div className="text-sm">
                <p className="font-semibold text-[#111827]">
                  Similar open report found nearby ({result.duplicate_of})
                </p>
                <p className="mt-0.5 text-[#4B5563]">
                  Your report has been linked with the existing cluster to boost
                  community urgency without duplicating work orders.
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4">
              <p className="text-xs font-medium text-[#4B5563]">AI Category</p>
              <p className="mt-1 text-base font-semibold text-[#111827]">
                {result.category}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4">
              <p className="text-xs font-medium text-[#4B5563]">
                Assigned Department
              </p>
              <p className="mt-1 text-base font-semibold text-[#111827]">
                {result.department}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#14325C]">
              <Cpu className="h-4 w-4" strokeWidth={1.5} />
              <span>AI Priority Reason</span>
            </div>
            <p className="mt-1.5 text-sm text-[#111827]">
              {result.priority_reason}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={`/track/${result.complaint_id}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#14325C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0F2647]"
            >
              <span>Track this complaint</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
            <Link
              href="/map"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-medium text-[#111827] hover:bg-[#F7F8FA]"
            >
              View on city map
            </Link>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setText("");
                setPhoto(null);
              }}
              className="inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium text-[#4B5563] hover:text-[#111827]"
            >
              Submit another
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)] sm:p-8"
        >
          {/* Description + Web Speech API voice input */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="complaint-text"
                className="text-sm font-medium text-[#111827]"
              >
                Describe the issue <span className="text-[#DC2626]">*</span>
              </label>
              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  listening
                    ? "border-[#14325C] bg-[#14325C] text-white"
                    : "border-[#E5E7EB] bg-[#F7F8FA] text-[#111827] hover:border-[#14325C]"
                }`}
              >
                {listening ? (
                  <>
                    <MicOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Listening... Stop</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5 text-[#14325C]" strokeWidth={1.5} />
                    <span>Voice input</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              id="complaint-text"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g., Deep pothole near Model Town bus stand causing waterlogging and two-wheeler hazards..."
              className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#14325C]"
            />
            <p className="mt-1 text-xs text-[#4B5563]">
              Supports English, Hindi (हिन्दी), and Punjabi (ਪੰਜਾਬੀ).
            </p>
          </div>

          {/* Photo Upload */}
          <PhotoUpload value={photo} onChange={setPhoto} />

          {/* Map pin + location */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-medium text-[#111827]">
                Location pin (click map or drag marker)
              </label>
              <button
                type="button"
                onClick={handleLocateMe}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 text-xs font-medium text-[#14325C] hover:bg-white"
              >
                <LocateFixed className="h-3.5 w-3.5" strokeWidth={1.5} />
                Use my location
              </button>
            </div>

            <ReportPinMap lat={lat} lng={lng} onChange={handlePinChange} />

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="area-input"
                  className="block text-xs font-medium text-[#4B5563]"
                >
                  Area / Street address {geocoding && "(Resolving...)"}
                </label>
                <div className="relative mt-1">
                  <MapPin
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#14325C]"
                    strokeWidth={1.5}
                  />
                  <input
                    id="area-input"
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pr-3 pl-9 text-sm text-[#111827] focus:border-[#14325C]"
                  />
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-[#4B5563]">
                  Coordinates
                </p>
                <p className="mt-1 flex h-11 items-center rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 font-mono text-xs text-[#111827]">
                  {lat.toFixed(4)}, {lng.toFixed(4)}
                </p>
              </div>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/5 px-4 py-3 text-sm text-[#DC2626]"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-5">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#14325C] px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0F2647] disabled:opacity-60"
            >
              <Cpu className="h-4 w-4" strokeWidth={1.5} />
              <span>
                {submitting
                  ? "Analysing with AI & Submitting..."
                  : "Submit grievance"}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
