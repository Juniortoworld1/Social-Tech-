"use client";

import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Construction,
  Droplets,
  Lightbulb,
  Trash2,
  Waves,
} from "lucide-react";

const CATEGORY_CARDS = [
  {
    name: "Road",
    department: "Roads & Bridges Engineering Wing",
    sla: "24–48 hrs target",
    description:
      "Potholes, broken footpaths, collapsed culverts, and damaged speed breakers.",
    icon: Construction,
  },
  {
    name: "Garbage",
    department: "Solid Waste Management Cell",
    sla: "12–24 hrs target",
    description:
      "Overflowing community bins, uncollected waste piles, and illegal dumping spots.",
    icon: Trash2,
  },
  {
    name: "Drainage",
    department: "Stormwater & Sewerage Division",
    sla: "24 hrs target",
    description:
      "Blocked storm drains, overflowing manholes, and street waterlogging hazards.",
    icon: Waves,
  },
  {
    name: "Streetlight",
    department: "Municipal Electrical & Lighting Dept",
    sla: "48 hrs target",
    description:
      "Dark stretches, flickering LED poles, and exposed electrical junction covers.",
    icon: Lightbulb,
  },
  {
    name: "Water",
    department: "Water Supply & Distribution Board",
    sla: "24 hrs target",
    description:
      "Burst supply lines, leaking valves, low pressure zones, and contamination alerts.",
    icon: Droplets,
  },
];

export function HorizontalScroller() {
  const reducedMotion = useReducedMotion();
  const targetRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-42%"]);

  if (reducedMotion) {
    return (
      <section className="border-y border-[#E5E7EB] bg-[#F7F8FA] py-20">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
            What you can report
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827]">
            Five core civic infrastructure categories
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.name}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#14325C]">
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#111827]">
                    {card.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#4B5563]">
                    {card.description}
                  </p>
                  <p className="mt-4 text-xs font-medium text-[#14325C]">
                    {card.department}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={targetRef}
      className="relative border-y border-[#E5E7EB] bg-[#F7F8FA] lg:h-[190vh]"
      aria-label="What you can report"
    >
      <div className="lg:sticky lg:top-16 lg:flex lg:min-h-[72vh] lg:flex-col lg:justify-center lg:overflow-x-clip py-16">
        <div className="mx-auto w-full max-w-6xl px-6 lg:px-10">
          <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
            What you can report
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            Every neighbourhood issue routed to the exact wing
          </h2>
        </div>

        <div className="mt-10 overflow-x-auto px-6 pb-4 lg:overflow-hidden lg:px-10">
          <motion.div
            style={{ x }}
            className="flex w-max gap-5 will-change-transform lg:pl-[max(0px,calc((100vw-72rem)/2-6rem))]"
          >
            {CATEGORY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.name}
                  className="w-[290px] shrink-0 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)] sm:w-[320px]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] text-[#14325C]">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <span className="rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-0.5 text-xs font-medium text-[#4B5563]">
                      {card.sla}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-[#111827]">
                    {card.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                    {card.description}
                  </p>
                  <p className="mt-5 border-t border-[#E5E7EB] pt-3 text-xs font-medium text-[#14325C]">
                    {card.department}
                  </p>
                </article>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
