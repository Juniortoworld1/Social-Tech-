"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { setOnboardingSeen } from "@/lib/auth";
import { MOTION_EASE } from "@/lib/motion";

interface SlideConfig {
  id: number;
  title: string;
  description: string;
  renderIllustration: (reduced: boolean | null) => React.ReactNode;
}

const SLIDES: SlideConfig[] = [
  {
    id: 0,
    title: "Report in seconds",
    description:
      "Take a photo, drop a pin on the city map, and describe the civic issue in English, Hindi, or Punjabi.",
    renderIllustration: (reduced) => (
      <svg
        viewBox="0 0 320 220"
        className="h-52 w-full max-w-[320px]"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="32"
          y="26"
          width="256"
          height="168"
          rx="16"
          stroke="#E5E7EB"
          strokeWidth="2"
          fill="#F7F8FA"
        />
        {/* Camera viewfinder frame */}
        <motion.rect
          x="64"
          y="54"
          width="110"
          height="84"
          rx="10"
          fill="#FFFFFF"
          stroke="#14325C"
          strokeWidth="2"
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: MOTION_EASE }}
        />
        <motion.circle
          cx="119"
          cy="96"
          r="18"
          stroke="#14325C"
          strokeWidth="2"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, ease: MOTION_EASE }}
        />
        <circle cx="119" cy="96" r="5" fill="#14325C" />
        {/* Map pin */}
        <motion.path
          d="M224 62 C209 62 197 74 197 89 C197 109 224 134 224 134 C224 134 251 109 251 89 C251 74 239 62 224 62 Z"
          stroke="#14325C"
          strokeWidth="2.2"
          fill="#FFFFFF"
          initial={reduced ? false : { y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15, ease: MOTION_EASE }}
        />
        <circle cx="224" cy="89" r="7" fill="#14325C" />
        {/* Description bars */}
        <motion.line
          x1="64"
          y1="158"
          x2="210"
          y2="158"
          stroke="#14325C"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        />
        <motion.line
          x1="64"
          y1="172"
          x2="160"
          y2="172"
          stroke="#9CA3AF"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.35 }}
        />
      </svg>
    ),
  },
  {
    id: 1,
    title: "AI sorts and prioritises",
    description:
      "Every report is classified by category, urgency, and municipal department—with a transparent, one-line reason.",
    renderIllustration: (reduced) => (
      <svg
        viewBox="0 0 320 220"
        className="h-52 w-full max-w-[320px]"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="32"
          y="26"
          width="256"
          height="168"
          rx="16"
          stroke="#E5E7EB"
          strokeWidth="2"
          fill="#F7F8FA"
        />
        {/* Triage node tree */}
        <motion.rect
          x="122"
          y="46"
          width="76"
          height="30"
          rx="8"
          fill="#14325C"
          initial={reduced ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        />
        <line x1="142" y1="61" x2="178" y2="61" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <motion.path
          d="M160 76 L160 98 M160 98 L92 120 M160 98 L160 120 M160 98 L228 120"
          stroke="#14325C"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.65, ease: MOTION_EASE }}
        />
        {[
          { x: 56, label: "CAT" },
          { x: 124, label: "SLA" },
          { x: 192, label: "DEPT" },
        ].map((card, i) => (
          <motion.g
            key={card.label}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 + i * 0.1 }}
          >
            <rect
              x={card.x}
              y="122"
              width="72"
              height="48"
              rx="10"
              fill="#FFFFFF"
              stroke="#14325C"
              strokeWidth="1.8"
            />
            <line
              x1={card.x + 14}
              y1="140"
              x2={card.x + 58}
              y2="140"
              stroke="#14325C"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1={card.x + 14}
              y1="152"
              x2={card.x + 44}
              y2="152"
              stroke="#9CA3AF"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </motion.g>
        ))}
      </svg>
    ),
  },
  {
    id: 2,
    title: "Track until resolved",
    description:
      "Follow every stage in real time—from submitted and assigned to in-progress and verified fixed.",
    renderIllustration: (reduced) => (
      <svg
        viewBox="0 0 320 220"
        className="h-52 w-full max-w-[320px]"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="32"
          y="26"
          width="256"
          height="168"
          rx="16"
          stroke="#E5E7EB"
          strokeWidth="2"
          fill="#F7F8FA"
        />
        {/* Vertical timeline steps */}
        <motion.line
          x1="88"
          y1="58"
          x2="88"
          y2="162"
          stroke="#14325C"
          strokeWidth="2.5"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.75, ease: MOTION_EASE }}
        />
        {[58, 93, 128, 163].map((cy, idx) => (
          <motion.g
            key={cy}
            initial={reduced ? false : { opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.15 + idx * 0.12 }}
          >
            <circle
              cx="88"
              cy={cy}
              r="9"
              fill={idx === 3 ? "#14325C" : "#FFFFFF"}
              stroke="#14325C"
              strokeWidth="2.2"
            />
            {idx === 3 && (
              <path
                d="M84 163 L87 166 L93 160"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <rect
              x="114"
              y={cy - 10}
              width={idx === 3 ? 132 : 112}
              height="20"
              rx="6"
              fill="#FFFFFF"
              stroke="#E5E7EB"
              strokeWidth="1.5"
            />
            <line
              x1="126"
              y1={cy}
              x2={idx === 3 ? 228 : 198}
              y2={cy}
              stroke={idx === 3 ? "#14325C" : "#6B7280"}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </motion.g>
        ))}
      </svg>
    ),
  },
];

export function OnboardingSlides() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const finishOnboarding = useCallback(() => {
    setOnboardingSeen();
    router.push("/login");
  }, [router]);

  const goNext = useCallback(() => {
    if (index === SLIDES.length - 1) {
      finishOnboarding();
      return;
    }
    setDirection(1);
    setIndex((i) => Math.min(SLIDES.length - 1, i + 1));
  }, [index, finishOnboarding]);

  const goBack = useCallback(() => {
    if (index === 0) return;
    setDirection(-1);
    setIndex((i) => Math.max(0, i - 1));
  }, [index]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goBack();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goBack]);

  const current = SLIDES[index];

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-6 py-6 sm:px-10 sm:py-8">
      {/* Top bar */}
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14325C] text-white">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <span className="text-sm font-semibold tracking-tight text-[#111827]">
            CivicResolve AI
          </span>
        </div>

        <button
          type="button"
          onClick={finishOnboarding}
          className="min-h-[44px] rounded-xl px-4 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F7F8FA] hover:text-[#111827]"
        >
          Skip
        </button>
      </header>

      {/* Center carousel */}
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center py-8">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            drag={reducedMotion ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.x < -55) goNext();
              if (info.offset.x > 55) goBack();
            }}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction > 0 ? 40 : -40 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction > 0 ? -40 : 40 }
            }
            transition={{ duration: 0.32, ease: MOTION_EASE }}
            className="flex w-full cursor-grab flex-col items-center text-center active:cursor-grabbing"
          >
            <div className="mb-8 flex w-full justify-center">
              {current.renderIllustration(reducedMotion)}
            </div>

            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl"
            >
              {current.title}
            </motion.h1>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.14 }}
              className="mt-3 max-w-md text-base leading-relaxed text-[#4B5563]"
            >
              {current.description}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom controls */}
      <footer className="mx-auto flex w-full max-w-xl items-center justify-between gap-4 pb-2">
        <div className="w-24">
          {index > 0 && (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F7F8FA]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              Back
            </button>
          )}
        </div>

        {/* Progress dots */}
        <div className="flex items-center gap-2" role="tablist" aria-label="Onboarding steps">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}: ${s.title}`}
              onClick={() => {
                setDirection(i > index ? 1 : -1);
                setIndex(i);
              }}
              className="flex h-11 w-6 items-center justify-center"
            >
              <span
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-6 bg-[#14325C]" : "w-2 bg-[#E5E7EB]"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="flex w-32 justify-end">
          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#14325C] px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0F2647]"
          >
            <span>{index === SLIDES.length - 1 ? "Get started" : "Next"}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </footer>
    </div>
  );
}
