"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { MOTION_EASE } from "@/lib/motion";

const BREAKDOWN_ITEMS = [
  { label: "Physical severity & hazard", score: 34, max: 40 },
  { label: "School / hospital / traffic corridor", score: 22, max: 25 },
  { label: "SLA time sensitivity", score: 17, max: 20 },
  { label: "Corroborating citizen reports", score: 15, max: 15 },
];

const REASON_LINE =
  "High commuter hazard near Government School crossing corroborated by 3 citizen reports.";

export function ScoreDial() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reducedMotion = useReducedMotion();

  const targetScore = 88;
  const [typedLength, setTypedLength] = useState(0);
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (!inView || reducedMotion) return;

    const start = performance.now();
    let frame = 0;
    const animateScore = (now: number) => {
      const p = Math.min(1, (now - start) / 900);
      setDisplayScore(Math.round(targetScore * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(animateScore);
    };
    frame = requestAnimationFrame(animateScore);

    let charIdx = 0;
    const typeTimer = setInterval(() => {
      charIdx += 2;
      setTypedLength(Math.min(REASON_LINE.length, charIdx));
      if (charIdx >= REASON_LINE.length) clearInterval(typeTimer);
    }, 24);

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(typeTimer);
    };
  }, [inView, reducedMotion]);

  const effectiveScore = reducedMotion ? targetScore : displayScore;
  const effectiveTypedLen = reducedMotion ? REASON_LINE.length : typedLength;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - targetScore / 100);

  return (
    <div
      ref={ref}
      className="grid gap-8 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_2px_10px_rgba(17,24,39,0.04)] lg:grid-cols-12 lg:items-center lg:p-10"
    >
      {/* Left: Animated SVG Score Dial */}
      <div className="flex flex-col items-center justify-center lg:col-span-4">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <svg className="h-40 w-40 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
            <circle
              cx="70"
              cy="70"
              r={radius}
              stroke="#E5E7EB"
              strokeWidth="10"
              fill="none"
            />
            <motion.circle
              cx="70"
              cy="70"
              r={radius}
              stroke="#14325C"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={
                inView
                  ? { strokeDashoffset: targetOffset }
                  : { strokeDashoffset: circumference }
              }
              transition={
                reducedMotion
                  ? { duration: 0.1 }
                  : { duration: 1.0, ease: MOTION_EASE }
              }
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {effectiveScore}
            </span>
            <span className="text-xs font-medium text-[#4B5563]">
              out of 100
            </span>
          </div>
        </div>
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/30 bg-[#DC2626]/10 px-3 py-1 text-xs font-medium text-[#B91C1C]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
          High Priority
        </span>
      </div>

      {/* Right: Sequential breakdown bars + typed reason */}
      <div className="space-y-5 lg:col-span-8">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
            Explainable Priority Engine
          </p>
          <h3 className="mt-1 text-xl font-semibold text-[#111827]">
            Every score has a verifiable breakdown
          </h3>
        </div>

        <div className="space-y-3.5">
          {BREAKDOWN_ITEMS.map((item, idx) => {
            const pct = item.score / item.max;
            return (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                  <span className="text-[#111827]">{item.label}</span>
                  <span className="text-[#4B5563] tabular-nums">
                    {item.score} / {item.max}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F7F8FA]">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={inView ? { scaleX: pct } : { scaleX: 0 }}
                    transition={
                      reducedMotion
                        ? { duration: 0.1 }
                        : {
                            duration: 0.65,
                            delay: 0.15 + idx * 0.12,
                            ease: MOTION_EASE,
                          }
                    }
                    style={{ transformOrigin: "left" }}
                    className="h-full w-full rounded-full bg-[#14325C]"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4">
          <p className="text-[11px] font-semibold tracking-wider text-[#4B5563] uppercase">
            AI Priority Reason
          </p>
          <p className="mt-1 min-h-[1.5rem] text-sm font-medium text-[#111827]">
            {REASON_LINE.slice(0, effectiveTypedLen)}
            {effectiveTypedLen < REASON_LINE.length && (
              <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-[#14325C] align-middle" />
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
