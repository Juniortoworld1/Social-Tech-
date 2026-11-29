"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface StatCounterProps {
  value: number;
  suffix?: string;
  label: string;
  helper?: string;
}

export function StatCounter({
  value,
  suffix = "",
  label,
  helper,
}: StatCounterProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!inView || reducedMotion) return;

    const duration = 900;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(value * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, value, reducedMotion]);

  const effectiveValue = reducedMotion ? value : displayValue;

  return (
    <div
      ref={ref}
      className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)]"
    >
      <p className="text-3xl font-semibold tracking-tight text-[#14325C] tabular-nums sm:text-4xl">
        {effectiveValue.toLocaleString("en-IN")}
        {suffix}
      </p>
      <p className="mt-2 text-sm font-semibold text-[#111827]">{label}</p>
      {helper && <p className="mt-1 text-xs text-[#4B5563]">{helper}</p>}
    </div>
  );
}
