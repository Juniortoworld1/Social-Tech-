"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { fadeUpVariant, simpleFadeVariant } from "@/lib/motion";

interface ScrollSectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export function ScrollSection({
  children,
  className = "",
  id,
}: ScrollSectionProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.section
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={reducedMotion ? simpleFadeVariant : fadeUpVariant}
      className={className}
    >
      {children}
    </motion.section>
  );
}
