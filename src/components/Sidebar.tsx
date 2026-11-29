"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  FilePlus2,
  FileText,
  Globe,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Map as MapIcon,
  Menu,
  SearchCheck,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { SidebarItem } from "./SidebarItem";
import { useAuth } from "./AuthProvider";
import { LANGUAGE_LABELS, type Language } from "@/lib/i18n";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, language, setLanguage, logout, t } = useAuth();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseMobile();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const citizenNav = [
    { href: "/home", label: t.nav.home, icon: Home },
    { href: "/report", label: t.nav.report, icon: FilePlus2 },
    { href: "/my-complaints", label: t.nav.myComplaints, icon: FileText },
    { href: "/map", label: t.nav.map, icon: MapIcon },
    { href: "/track", label: t.nav.track, icon: SearchCheck },
    { href: "/profile", label: t.nav.profile, icon: User },
  ];

  const isOfficer = user?.role === "officer" || user?.role === "admin";
  const officerNav = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    {
      href: "/dashboard/complaints",
      label: t.nav.allComplaints,
      icon: ListChecks,
    },
    { href: "/dashboard/analytics", label: t.nav.analytics, icon: BarChart3 },
  ];

  const isItemActive = (href: string) => {
    if (href === "/dashboard") {
      return (
        pathname === "/dashboard" ||
        (pathname.startsWith("/dashboard/") &&
          !pathname.startsWith("/dashboard/complaints") &&
          !pathname.startsWith("/dashboard/analytics"))
      );
    }
    if (href === "/track") {
      return pathname === "/track" || pathname.startsWith("/track/");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = () => {
    logout();
    onCloseMobile();
    router.replace("/login");
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "CR";

  const renderContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-white">
        {/* Top brand + hamburger */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-[#E5E7EB] px-3 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!isCollapsed && (
            <div className="flex items-center gap-2.5 pl-1">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14325C] text-white">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold tracking-tight text-[#111827]">
                  CivicResolve AI
                </p>
                <p className="text-[11px] text-[#4B5563]">
                  {t.brandTagline}
                </p>
              </div>
            </div>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[#4B5563] hover:bg-[#F7F8FA] hover:text-[#111827]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={
                isCollapsed ? t.nav.expandSidebar : t.nav.collapseSidebar
              }
              title={
                isCollapsed ? t.nav.expandSidebar : t.nav.collapseSidebar
              }
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[#4B5563] hover:bg-[#F7F8FA] hover:text-[#111827]"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav
          aria-label="Primary navigation"
          className="flex-1 space-y-6 overflow-y-auto px-3 py-4"
        >
          <div className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-[#4B5563] uppercase">
                {t.nav.citizenSection}
              </p>
            )}
            {citizenNav.map((item) => (
              <SidebarItem
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={isItemActive(item.href)}
                collapsed={isCollapsed}
                onNavigate={isMobile ? onCloseMobile : undefined}
              />
            ))}
          </div>

          {isOfficer && (
            <div className="space-y-1 border-t border-[#E5E7EB] pt-4">
              {!isCollapsed && (
                <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-[#4B5563] uppercase">
                  {t.nav.officerSection}
                </p>
              )}
              {officerNav.map((item) => (
                <SidebarItem
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  active={isItemActive(item.href)}
                  collapsed={isCollapsed}
                  onNavigate={isMobile ? onCloseMobile : undefined}
                />
              ))}
            </div>
          )}
        </nav>

        {/* Language switcher + Footer */}
        <div className="shrink-0 space-y-3 border-t border-[#E5E7EB] p-3">
          {isCollapsed ? (
            <button
              type="button"
              onClick={() => {
                const order: Language[] = ["en", "hi", "pa"];
                const next = order[(order.indexOf(language) + 1) % order.length];
                void setLanguage(next);
              }}
              title={`${t.nav.language}: ${LANGUAGE_LABELS[language]}`}
              aria-label={`Switch language (${LANGUAGE_LABELS[language]})`}
              className="flex h-11 w-full items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] text-xs font-semibold text-[#14325C] hover:bg-white"
            >
              {language.toUpperCase()}
            </button>
          ) : (
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-2">
              <div className="mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-medium text-[#4B5563]">
                <Globe className="h-3.5 w-3.5 text-[#14325C]" strokeWidth={1.5} />
                <span>{t.nav.language}</span>
              </div>
              <div className="grid grid-cols-3 gap-1" role="group" aria-label="Language switcher">
                {(["en", "hi", "pa"] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => void setLanguage(lang)}
                    className={`min-h-[34px] rounded-lg px-2 text-xs font-medium transition-colors ${
                      language === lang
                        ? "bg-[#14325C] text-white"
                        : "bg-white text-[#4B5563] hover:text-[#111827]"
                    }`}
                  >
                    {LANGUAGE_LABELS[lang]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* User footer */}
          <div
            className={`flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white p-2 ${
              isCollapsed ? "flex-col justify-center" : "justify-between"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14325C] text-xs font-semibold text-white">
                {initials}
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#111827]">
                    {user?.name || "Citizen"}
                  </p>
                  <p className="truncate text-xs text-[#4B5563]">
                    {user?.masked_phone || "+91 98XXXXX210"}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label={t.nav.logout}
              title={t.nav.logout}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#4B5563] hover:bg-[#F7F8FA] hover:text-[#14325C]"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:block border-r border-[#E5E7EB] bg-white transition-[width] duration-200 ease-out ${
          collapsed ? "md:w-[72px]" : "md:w-[260px]"
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile off-canvas drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#111827]/35 backdrop-blur-[1px]"
              aria-hidden="true"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-[260px] border-r border-[#E5E7EB] bg-white shadow-xl"
            >
              {renderContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
