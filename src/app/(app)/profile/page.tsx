"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ProfileCard } from "@/components/ProfileCard";
import { LoginHistory } from "@/components/LoginHistory";
import { getMyComplaints, getMyLoginHistory, updateMe } from "@/lib/api";
import type { LoginHistoryEntry } from "@/lib/mockData";

export default function ProfilePage() {
  const router = useRouter();
  const {
    user,
    language,
    setLanguage,
    setAuthenticatedUser,
    logout,
    showToast,
  } = useAuth();

  const [totalFiled, setTotalFiled] = useState(0);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [loginEntries, setLoginEntries] = useState<LoginHistoryEntry[]>([]);

  useEffect(() => {
    Promise.all([getMyComplaints(), getMyLoginHistory()]).then(
      ([mine, logins]) => {
        setTotalFiled(mine.length);
        setResolvedCount(
          mine.filter((c) => c.status === "Resolved").length
        );
        setLoginEntries(logins);
      }
    );
  }, []);

  if (!user) return null;

  const handleUpdateProfile = async (patch: { name: string; area: string }) => {
    const updated = await updateMe(patch);
    setAuthenticatedUser(updated);
    showToast("Profile updated.", "success");
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="mx-auto max-w-4xl px-6 pt-20 pb-16 md:pt-10 lg:px-10">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-wider text-[#14325C] uppercase">
          Account &amp; Security
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#111827]">
          Profile
        </h1>
      </div>

      <div className="space-y-6">
        <ProfileCard
          user={user}
          totalFiled={totalFiled}
          resolvedCount={resolvedCount}
          openCount={Math.max(0, totalFiled - resolvedCount)}
          language={language}
          onUpdateProfile={handleUpdateProfile}
          onChangeLanguage={setLanguage}
          onLogout={handleLogout}
        />

        <LoginHistory entries={loginEntries} />
      </div>
    </div>
  );
}
