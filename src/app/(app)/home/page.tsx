"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { StickySteps } from "@/components/StickySteps";
import { StatCounter } from "@/components/StatCounter";
import { HorizontalScroller } from "@/components/HorizontalScroller";
import { ScoreDial } from "@/components/ScoreDial";
import { DuplicateMergeAnimation } from "@/components/DuplicateMergeAnimation";
import { ScrollSection } from "@/components/ScrollSection";
import { getDashboardStats, getMyComplaints, getMyLoginHistory } from "@/lib/api";
import {
  MOTION_EASE,
  simpleFadeVariant,
  slideFromLeftVariant,
  slideFromRightVariant,
  springPopVariant,
  staggerContainerVariant,
} from "@/lib/motion";

const MINI_MAP_PINS = [
  { id: 1, x: "18%", y: "28%", color: "#16A34A", label: "Resolved" },
  { id: 2, x: "32%", y: "55%", color: "#F5B301", label: "In Progress" },
  { id: 3, x: "47%", y: "34%", color: "#DC2626", label: "High Priority" },
  { id: 4, x: "61%", y: "62%", color: "#16A34A", label: "Resolved" },
  { id: 5, x: "74%", y: "26%", color: "#F5B301", label: "Assigned" },
  { id: 6, x: "83%", y: "52%", color: "#DC2626", label: "SLA Overdue" },
  { id: 7, x: "26%", y: "74%", color: "#16A34A", label: "Resolved" },
  { id: 8, x: "53%", y: "76%", color: "#F5B301", label: "Submitted" },
];

export default function HomePage() {
  const { user, t } = useAuth();
  const reducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  const [myCount, setMyCount] = useState(6);
  const [myResolvedCount, setMyResolvedCount] = useState(2);
  const [lastLoginText, setLastLoginText] = useState("Today");
  const [totalReported, setTotalReported] = useState(60);
  const [totalResolved, setTotalResolved] = useState(24);
  const [avgHours, setAvgHours] = useState(28);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Smooth scrolling via Lenis
  useEffect(() => {
    if (reducedMotion) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 480);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    Promise.all([
      getDashboardStats(),
      getMyComplaints(),
      getMyLoginHistory(),
    ])
      .then(([stats, mine, logins]) => {
        setTotalReported(stats.total);
        setTotalResolved(stats.resolved);
        setAvgHours(stats.avgResolutionHours);
        setMyCount(mine.length);
        setMyResolvedCount(
          mine.filter((c) => c.status === "Resolved").length
        );
        if (logins[0]) {
          setLastLoginText(
            new Date(logins[0].timestamp).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })
          );
        }
      })
      .catch(() => {
        // Fallback defaults remain
      });
  }, []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgParallaxY = useTransform(heroProgress, [0, 1], [0, 48]);

  const greetingPrefix = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return t.greeting.morning;
    if (hour < 17) return t.greeting.afternoon;
    return t.greeting.evening;
  }, [t]);

  const firstName = user?.name?.split(" ")[0] || "Citizen";
  const heroHeadingWords = `${greetingPrefix}, ${firstName}.`.split(" ");

  const scrollToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="relative bg-white">
      {/* Slim scroll progress bar at top of content area */}
      <motion.div
        style={{ scaleX: reducedMotion ? scrollYProgress : scaleX, transformOrigin: "left" }}
        className="fixed top-0 right-0 left-0 z-30 h-[3px] bg-[#14325C] md:left-auto md:w-full"
        aria-hidden="true"
      />

      {/* 1. Hero section */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-[#E5E7EB] bg-white pt-20 pb-24 sm:pt-24 sm:pb-28"
      >
        {/* Subtle navy dot/line pattern with light parallax */}
        <motion.div
          style={reducedMotion ? undefined : { y: bgParallaxY }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
        >
          <svg className="h-full w-full">
            <defs>
              <pattern
                id="hero-navy-grid"
                width="36"
                height="36"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="1.5" cy="1.5" r="1.2" fill="#14325C" fillOpacity="0.22" />
                <path
                  d="M 36 0 L 0 0 0 36"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="0.8"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-navy-grid)" />
          </svg>
        </motion.div>

        <div className="relative mx-auto max-w-6xl px-6 lg:px-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-1 text-xs font-medium text-[#14325C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#14325C]" />
            CivicResolve AI · Tech4Society DG-01
          </p>

          <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-[#111827] sm:text-5xl lg:text-6xl lg:leading-[1.12]">
            {heroHeadingWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="mr-[0.26em] inline-block overflow-hidden align-bottom"
              >
                <motion.span
                  initial={reducedMotion ? { opacity: 0 } : { y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: reducedMotion ? 0.2 : 0.55,
                    delay: reducedMotion ? 0 : idx * 0.08,
                    ease: MOTION_EASE,
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: MOTION_EASE }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-[#4B5563] sm:text-lg"
          >
            {t.hero.subtitle}
          </motion.p>

          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: MOTION_EASE }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link
              href="/report"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#14325C] px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0F2647]"
            >
              <span>{t.hero.reportCta}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>

            <Link
              href="/map"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-6 py-3 text-sm font-medium text-[#111827] transition-colors hover:border-[#14325C]/40 hover:bg-[#F7F8FA]"
            >
              <MapPin className="h-4 w-4 text-[#14325C]" strokeWidth={1.5} />
              <span>{t.hero.mapCta}</span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 2. Sticky "How it works" */}
      <StickySteps />

      {/* 3. Count-up stats */}
      <ScrollSection className="border-t border-[#E5E7EB] bg-white py-20">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <div className="mb-10 max-w-xl">
            <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
              Civic Accountability
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827]">
              Measurable city-wide resolution
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCounter
              value={totalReported}
              label="Total reported"
              helper="Across all 20 municipal wards"
            />
            <StatCounter
              value={totalResolved}
              label="Resolved"
              helper="Verified fixed with audit trail"
            />
            <StatCounter
              value={avgHours}
              suffix=" hrs"
              label="Average resolution time"
              helper="Down from 5.4 days manual baseline"
            />
            <StatCounter
              value={1420}
              suffix="+"
              label="Citizens helped"
              helper="Active mobile-verified residents"
            />
          </div>
        </div>
      </ScrollSection>

      {/* 4. Horizontal scroll-driven categories */}
      <HorizontalScroller />

      {/* 5. Explainable priority */}
      <ScrollSection className="mx-auto max-w-6xl px-6 py-24 lg:px-10">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
            Explainable AI
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827]">
            No black-box queues
          </h2>
          <p className="mt-2 text-base text-[#4B5563]">
            Every citizen and officer sees the exact factors behind a ticket&apos;s
            priority score and SLA window.
          </p>
        </div>
        <ScoreDial />
      </ScrollSection>

      {/* 6. Duplicates merged */}
      <section className="mx-auto max-w-6xl px-6 pb-24 lg:px-10">
        <DuplicateMergeAnimation />
      </section>

      {/* 7. Live city map teaser */}
      <ScrollSection className="border-y border-[#E5E7EB] bg-[#F7F8FA] py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
              Live City Map
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827]">
              See what is being fixed around you
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
              Explore every public complaint across the city, colour-coded by
              real-time status and urgency—green for resolved, yellow for open on
              track, and red for high-priority or overdue items.
            </p>

            <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#16A34A]/30 bg-white px-3 py-1 text-[#15803D]">
                <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                Resolved
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5B301]/40 bg-white px-3 py-1 text-[#926800]">
                <span className="h-2 w-2 rounded-full bg-[#F5B301]" />
                Open / On track
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/30 bg-white px-3 py-1 text-[#B91C1C]">
                <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                High Priority / Overdue
              </span>
            </div>

            <Link
              href="/map"
              className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#14325C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F2647]"
            >
              <span>Open full city map</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          {/* Mini map card with staggered spring pins */}
          <div className="lg:col-span-7">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.35 }}
              variants={staggerContainerVariant}
              className="relative h-72 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(17,24,39,0.04)] sm:h-80"
            >
              {/* Clean schematic street grid */}
              <svg
                className="h-full w-full"
                viewBox="0 0 600 320"
                fill="none"
                aria-hidden="true"
              >
                <rect width="600" height="320" fill="#FFFFFF" />
                <path
                  d="M0 90 H600 M0 190 H600 M0 265 H600 M120 0 V320 M280 0 V320 M450 0 V320"
                  stroke="#E5E7EB"
                  strokeWidth="2"
                />
                <path
                  d="M40 310 Q240 160 580 55"
                  stroke="#F3F4F6"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M40 310 Q240 160 580 55"
                  stroke="#E5E7EB"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
              </svg>

              {MINI_MAP_PINS.map((pin) => (
                <motion.div
                  key={pin.id}
                  variants={reducedMotion ? simpleFadeVariant : springPopVariant}
                  style={{ left: pin.x, top: pin.y }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-2.5 py-1 shadow-sm">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: pin.color }}
                    />
                    <span className="hidden text-[11px] font-medium text-[#111827] sm:inline">
                      {pin.label}
                    </span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </ScrollSection>

      {/* 8. Your activity: alternating left/right slide in */}
      <section className="mx-auto max-w-6xl px-6 py-24 lg:px-10">
        <div className="mb-10 max-w-xl">
          <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
            Your Activity
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827]">
            Personalised snapshot for {firstName}
          </h2>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={staggerContainerVariant}
          className="grid gap-5 md:grid-cols-3"
        >
          <motion.div
            variants={reducedMotion ? simpleFadeVariant : slideFromLeftVariant}
            className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#14325C]">
              <FileText className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <p className="mt-4 text-sm font-medium text-[#4B5563]">
              My complaints
            </p>
            <p className="mt-1 text-3xl font-semibold text-[#111827] tabular-nums">
              {myCount}
            </p>
            <Link
              href="/my-complaints"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#14325C] hover:underline"
            >
              <span>View all reports</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </motion.div>

          <motion.div
            variants={reducedMotion ? simpleFadeVariant : slideFromRightVariant}
            className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#14325C]">
              <Clock className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <p className="mt-4 text-sm font-medium text-[#4B5563]">Last login</p>
            <p className="mt-1 text-xl font-semibold text-[#111827]">
              {lastLoginText}
            </p>
            <Link
              href="/profile"
              className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-[#14325C] hover:underline"
            >
              <span>View login activity</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </motion.div>

          <motion.div
            variants={reducedMotion ? simpleFadeVariant : slideFromLeftVariant}
            className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#14325C]">
              <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <p className="mt-4 text-sm font-medium text-[#4B5563]">
              Resolved for you
            </p>
            <p className="mt-1 text-3xl font-semibold text-[#16A34A] tabular-nums">
              {myResolvedCount}
            </p>
            <Link
              href="/my-complaints"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#14325C] hover:underline"
            >
              <span>Inspect timelines</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* 9. Final call to action */}
      <ScrollSection className="border-t border-[#E5E7EB] bg-[#F7F8FA] py-24">
        <div className="mx-auto max-w-4xl px-6 text-center lg:px-10">
          <h2 className="text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            Spotted an issue in your neighbourhood?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#4B5563]">
            Submit photo evidence and a pin drop in under 30 seconds. Our AI
            triage engine routes it directly to the responsible municipal wing.
          </p>
          <motion.div
            whileHover={reducedMotion ? undefined : { y: -2 }}
            transition={{ duration: 0.2 }}
            className="mt-8 inline-block"
          >
            <Link
              href="/report"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#14325C] px-7 py-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0F2647]"
            >
              <span>Report an issue now</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </motion.div>
        </div>
      </ScrollSection>

      {/* Floating Back to top button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label={t.common.backToTop}
          className="fixed right-5 bottom-5 z-30 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-[#14325C] shadow-md transition-colors hover:bg-[#F7F8FA]"
        >
          <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
          <span className="hidden sm:inline">{t.common.backToTop}</span>
        </button>
      )}
    </div>
  );
}
