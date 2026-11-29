"use client";

import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

export function DuplicateMergeAnimation() {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"],
  });

  const leftPinX = useTransform(scrollYProgress, [0, 0.85], [-68, 0]);
  const rightPinX = useTransform(scrollYProgress, [0, 0.85], [68, 0]);
  const splitOpacity = useTransform(scrollYProgress, [0.72, 0.95], [1, 0]);
  const mergedOpacity = useTransform(scrollYProgress, [0.7, 0.95], [0, 1]);
  const mergedScale = useTransform(scrollYProgress, [0.7, 0.98], [0.85, 1]);

  return (
    <div
      ref={containerRef}
      className="grid gap-8 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-6 lg:grid-cols-12 lg:items-center lg:p-10"
    >
      <div className="lg:col-span-6">
        <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
          Duplicates Merged
        </p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
          One clean work order, amplified urgency
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#4B5563] sm:text-base">
          When multiple residents report the same pothole or broken streetlight
          nearby, CivicResolve AI links duplicate reports into a single cluster
          and raises its priority score automatically.
        </p>
      </div>

      <div className="lg:col-span-6">
        <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
          {/* Subtle grid background */}
          <svg
            className="absolute inset-0 h-full w-full opacity-40"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="dup-grid"
                width="28"
                height="28"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 28 0 L 0 0 0 28"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dup-grid)" />
          </svg>

          {reducedMotion ? (
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#14325C] text-white shadow-sm">
                <span className="text-sm font-semibold">2</span>
              </div>
              <span className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-semibold text-[#14325C] shadow-sm">
                reported by 2
              </span>
            </div>
          ) : (
            <div className="relative z-10 flex items-center justify-center">
              {/* Left drifting pin */}
              <motion.div
                style={{ x: leftPinX, opacity: splitOpacity }}
                className="absolute flex flex-col items-center"
                aria-hidden="true"
              >
                <svg width="36" height="44" viewBox="0 0 36 44" fill="none">
                  <path
                    d="M18 2C9.7 2 3 8.7 3 17C3 28.2 18 42 18 42C18 42 33 28.2 33 17C33 8.7 26.3 2 18 2Z"
                    fill="#FFFFFF"
                    stroke="#14325C"
                    strokeWidth="2.5"
                  />
                  <circle cx="18" cy="17" r="5" fill="#14325C" />
                </svg>
                <span className="mt-1 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#4B5563] shadow-sm">
                  Report A
                </span>
              </motion.div>

              {/* Right drifting pin */}
              <motion.div
                style={{ x: rightPinX, opacity: splitOpacity }}
                className="absolute flex flex-col items-center"
                aria-hidden="true"
              >
                <svg width="36" height="44" viewBox="0 0 36 44" fill="none">
                  <path
                    d="M18 2C9.7 2 3 8.7 3 17C3 28.2 18 42 18 42C18 42 33 28.2 33 17C33 8.7 26.3 2 18 2Z"
                    fill="#FFFFFF"
                    stroke="#14325C"
                    strokeWidth="2.5"
                  />
                  <circle cx="18" cy="17" r="5" fill="#14325C" />
                </svg>
                <span className="mt-1 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#4B5563] shadow-sm">
                  Report B
                </span>
              </motion.div>

              {/* Merged unified pin */}
              <motion.div
                style={{ opacity: mergedOpacity, scale: mergedScale }}
                className="flex flex-col items-center"
              >
                <svg width="46" height="54" viewBox="0 0 36 44" fill="none" aria-hidden="true">
                  <path
                    d="M18 2C9.7 2 3 8.7 3 17C3 28.2 18 42 18 42C18 42 33 28.2 33 17C33 8.7 26.3 2 18 2Z"
                    fill="#14325C"
                  />
                  <circle cx="18" cy="17" r="6" fill="#FFFFFF" />
                </svg>
                <span className="mt-1.5 rounded-full border border-[#14325C]/25 bg-[#14325C] px-3 py-1 text-xs font-semibold text-white shadow-sm">
                  reported by 2
                </span>
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
