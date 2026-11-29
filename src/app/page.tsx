"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { isOnboardingSeen } from "@/lib/auth";
import { useAuth } from "@/components/AuthProvider";

export default function SplashPage() {
  const router = useRouter();
  const { user, isReady } = useAuth();

  useEffect(() => {
    if (!isReady) return;

    const timer = setTimeout(() => {
      if (user) {
        router.replace("/home");
        return;
      }
      if (!isOnboardingSeen()) {
        router.replace("/welcome");
        return;
      }
      router.replace("/login");
    }, 350);

    return () => clearTimeout(timer);
  }, [isReady, user, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#14325C] text-white shadow-sm">
          <ShieldCheck className="h-7 w-7" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            CivicResolve AI
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            AI-Assisted Citizen Grievance Platform
          </p>
        </div>
        <div className="mt-2 h-1 w-32 overflow-hidden rounded-full bg-[#E5E7EB]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#14325C]" />
        </div>
      </div>
    </div>
  );
}
