"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface SidebarItemProps {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarItem({
  href,
  label,
  icon: Icon,
  active,
  collapsed,
  onNavigate,
}: SidebarItemProps) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={`group relative flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
        collapsed ? "justify-center px-0" : ""
      } ${
        active
          ? "text-[#14325C]"
          : "text-[#4B5563] hover:bg-[#F7F8FA] hover:text-[#111827]"
      }`}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active-bg"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="absolute inset-0 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]/80"
          aria-hidden="true"
        />
      )}

      {active && (
        <motion.span
          layoutId="sidebar-active-indicator"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#14325C]"
          aria-hidden="true"
        />
      )}

      <Icon
        className={`relative z-10 h-5 w-5 shrink-0 transition-colors ${
          active
            ? "text-[#14325C]"
            : "text-[#4B5563] group-hover:text-[#111827]"
        }`}
        strokeWidth={1.5}
      />

      {!collapsed && (
        <span className="relative z-10 truncate">{label}</span>
      )}

      {collapsed && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111827] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {label}
        </span>
      )}
    </Link>
  );
}
