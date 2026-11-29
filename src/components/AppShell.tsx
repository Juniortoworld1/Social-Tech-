"use client";

import React, { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { SIDEBAR_COLLAPSED_KEY } from "@/lib/auth";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    if (saved === "true") {
      queueMicrotask(() => setCollapsed(true));
    }
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-white text-[#111827]">
      {/* Mobile floating hamburger button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        className="fixed top-3.5 left-3.5 z-40 flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/95 text-[#14325C] shadow-sm backdrop-blur md:hidden"
      >
        <Menu className="h-5 w-5" strokeWidth={1.5} />
      </button>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main
        className={`min-h-screen transition-[padding-left] duration-200 ease-out ${
          collapsed ? "md:pl-[72px]" : "md:pl-[260px]"
        }`}
      >
        {children}
      </main>
    </div>
  );
}
