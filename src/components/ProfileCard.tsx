"use client";

import React, { useState } from "react";
import { Check, Edit3, Globe, LogOut, Shield, X } from "lucide-react";
import { LANGUAGE_LABELS, type Language } from "@/lib/i18n";
import type { UserProfile } from "@/lib/mockData";

interface ProfileCardProps {
  user: UserProfile;
  totalFiled: number;
  resolvedCount: number;
  openCount: number;
  language: Language;
  onUpdateProfile: (patch: { name: string; area: string }) => Promise<void>;
  onChangeLanguage: (lang: Language) => Promise<void>;
  onLogout: () => void;
}

export function ProfileCard({
  user,
  totalFiled,
  resolvedCount,
  openCount,
  language,
  onUpdateProfile,
  onChangeLanguage,
  onLogout,
}: ProfileCardProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [area, setArea] = useState(user.area);
  const [saving, setSaving] = useState(false);

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onUpdateProfile({ name: name.trim(), area: area.trim() });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main identity card */}
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#14325C] text-lg font-semibold text-white">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-[#111827]">
                  {user.name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-0.5 text-xs font-medium text-[#14325C] capitalize">
                  <Shield className="h-3 w-3" strokeWidth={1.5} />
                  {user.role}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#4B5563]">{user.masked_phone}</p>
              <p className="mt-0.5 text-xs text-[#4B5563]">
                {user.area} · Member since{" "}
                {new Date(user.member_since).toLocaleDateString("en-IN", {
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={() => {
                setName(user.name);
                setArea(user.area);
                setEditing(true);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA]"
            >
              <Edit3 className="h-3.5 w-3.5 text-[#14325C]" strokeWidth={1.5} />
              Edit details
            </button>
          )}
        </div>

        {editing && (
          <form
            onSubmit={handleSave}
            className="mt-6 space-y-4 border-t border-[#E5E7EB] pt-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-name"
                  className="block text-xs font-medium text-[#4B5563]"
                >
                  Full name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#14325C]"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-area"
                  className="block text-xs font-medium text-[#4B5563]"
                >
                  Area / Ward
                </label>
                <input
                  id="edit-area"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-[#E5E7EB] px-3 text-sm text-[#111827] focus:border-[#14325C]"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#14325C] px-4 text-xs font-medium text-white hover:bg-[#0F2647]"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                {saving ? "Saving..." : "Save changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-4 text-xs font-medium text-[#4B5563] hover:text-[#111827]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Stats row */}
        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#E5E7EB] pt-5">
          <div className="rounded-xl bg-[#F7F8FA] p-4">
            <p className="text-xs font-medium text-[#4B5563]">Total filed</p>
            <p className="mt-1 text-2xl font-semibold text-[#111827] tabular-nums">
              {totalFiled}
            </p>
          </div>
          <div className="rounded-xl bg-[#F7F8FA] p-4">
            <p className="text-xs font-medium text-[#4B5563]">Resolved</p>
            <p className="mt-1 text-2xl font-semibold text-[#16A34A] tabular-nums">
              {resolvedCount}
            </p>
          </div>
          <div className="rounded-xl bg-[#F7F8FA] p-4">
            <p className="text-xs font-medium text-[#4B5563]">Open</p>
            <p className="mt-1 text-2xl font-semibold text-[#14325C] tabular-nums">
              {openCount}
            </p>
          </div>
        </div>
      </section>

      {/* Preferences & Session actions */}
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Globe className="h-5 w-5 text-[#14325C]" strokeWidth={1.5} />
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                Language preference
              </h3>
              <p className="text-xs text-[#4B5563]">
                Applies across navigation and citizen portal text
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-1">
            {(["en", "hi", "pa"] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => void onChangeLanguage(lang)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-medium ${
                  language === lang
                    ? "bg-[#14325C] text-white"
                    : "text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                {LANGUAGE_LABELS[lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-5">
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#111827] hover:bg-[#F7F8FA]"
          >
            <LogOut className="h-4 w-4 text-[#14325C]" strokeWidth={1.5} />
            <span>Logout</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DC2626]/30 bg-white px-4 text-sm font-medium text-[#DC2626] hover:bg-[#DC2626]/5"
          >
            Log out of this device
          </button>
        </div>
      </section>
    </div>
  );
}
