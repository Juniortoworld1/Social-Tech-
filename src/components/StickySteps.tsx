"use client";

import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { CheckCircle2, Cpu, FilePlus2, Wrench } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

const STEPS = [
  {
    id: 0,
    tag: "01 · Report",
    title: "Capture evidence and exact location",
    description:
      "Snap a photo, drop a map pin, or speak your grievance in English, Hindi, or Punjabi. Uploaded directly in seconds.",
    icon: FilePlus2,
    cardTitle: "New Report Submitted",
    cardMeta: "Model Town, Jalandhar · Photo verified",
    cardDetail: "Deep pothole near bus bay causing evening traffic slowdowns.",
  },
  {
    id: 1,
    tag: "02 · AI analysis",
    title: "Transparent classification and urgency",
    description:
      "AI identifies the civic category, computes an explainable priority score, and checks nearby reports for duplicates.",
    icon: Cpu,
    cardTitle: "AI Triage Complete · High (86/100)",
    cardMeta: "Category: Road · 2 nearby reports merged",
    cardDetail: "Reason: Arterial road hazard near school & bus stop corridor.",
  },
  {
    id: 2,
    tag: "03 · Assigned",
    title: "Routed straight to the right department",
    description:
      "No manual forwarding delays. Your ticket enters the accountable municipal wing with a tracked SLA deadline.",
    icon: Wrench,
    cardTitle: "Assigned to Roads & Bridges Wing",
    cardMeta: "SLA Target: 24 hours · Crew #B-14",
    cardDetail: "Field engineer notified with geotagged coordinates and photo.",
  },
  {
    id: 3,
    tag: "04 · Resolved",
    title: "Verified fix with public accountability",
    description:
      "Track every status transition until the repair is completed, documented, and marked Resolved on the city map.",
    icon: CheckCircle2,
    cardTitle: "Marked Resolved · Verified",
    cardMeta: "Completed in 19 hours · Within SLA",
    cardDetail: "Resurfacing completed and site cleared for commuters.",
  },
];

export function StickySteps() {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const idx = Math.min(STEPS.length - 1, Math.floor(latest * STEPS.length));
    setActiveIndex(idx);
  });

  const activeStep = STEPS[activeIndex];
  const ActiveIcon = activeStep.icon;

  if (reducedMotion) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-20 lg:px-10">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827]">
            From citizen report to verified resolution
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-6"
              >
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#14325C]">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                  <span>{step.tag}</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-[#111827]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      className="relative mx-auto max-w-6xl px-6 py-16 lg:h-[240vh] lg:px-10"
      aria-label="How CivicResolve AI works"
    >
      <div className="lg:sticky lg:top-16 lg:flex lg:min-h-[76vh] lg:items-center">
        <div className="grid w-full gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left column: vertical progress + steps */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
              How it works
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
              From report to resolution, without guesswork
            </h2>

            <div className="relative mt-8 pl-7">
              {/* Background vertical track */}
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-1.5 w-0.5 bg-[#E5E7EB]"
              />
              {/* Scroll-driven filling line */}
              <motion.div
                aria-hidden="true"
                style={{ scaleY: lineScaleY, transformOrigin: "top" }}
                className="absolute top-2 bottom-2 left-1.5 w-0.5 bg-[#14325C]"
              />

              <div className="space-y-6">
                {STEPS.map((step, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`block w-full rounded-xl border p-4 text-left transition-colors ${
                        isActive
                          ? "border-[#14325C]/30 bg-[#F7F8FA]"
                          : "border-transparent bg-transparent opacity-65 hover:opacity-90"
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#14325C]">
                        {step.tag}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#111827]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">
                        {step.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: morphing enterprise preview card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-6 sm:p-8">
              <div className="mb-4 flex items-center justify-between text-xs font-medium text-[#4B5563]">
                <span>CivicResolve Workflow Preview</span>
                <span className="rounded-full border border-[#E5E7EB] bg-white px-2.5 py-0.5 text-[#14325C]">
                  Step {activeIndex + 1} of 4
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -14, scale: 0.98 }}
                  transition={{ duration: 0.32, ease: MOTION_EASE }}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_6px_20px_rgba(17,24,39,0.05)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#14325C] text-white">
                      <ActiveIcon className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        activeIndex === 3
                          ? "border-[#16A34A]/30 bg-[#16A34A]/10 text-[#15803D]"
                          : "border-[#F5B301]/35 bg-[#F5B301]/10 text-[#926800]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          activeIndex === 3 ? "bg-[#16A34A]" : "bg-[#F5B301]"
                        }`}
                      />
                      {activeIndex === 3
                        ? "Resolved"
                        : activeIndex === 2
                        ? "Assigned"
                        : "Submitted"}
                    </span>
                  </div>

                  <h4 className="mt-5 text-lg font-semibold text-[#111827]">
                    {activeStep.cardTitle}
                  </h4>
                  <p className="mt-1 text-xs font-medium text-[#14325C]">
                    {activeStep.cardMeta}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                    {activeStep.cardDetail}
                  </p>

                  {/* Minimal progress pills */}
                  <div className="mt-6 grid grid-cols-4 gap-2">
                    {STEPS.map((s, idx) => (
                      <div
                        key={s.id}
                        className={`h-1.5 rounded-full transition-colors ${
                          idx <= activeIndex ? "bg-[#14325C]" : "bg-[#E5E7EB]"
                        }`}
                      />
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
