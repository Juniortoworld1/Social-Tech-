"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "./AuthProvider";

export function OfficerGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user || (user.role !== "officer" && user.role !== "admin")) {
    return (
      <div className="mx-auto max-w-xl px-6 pt-24 pb-16">
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#14325C]">
            <ShieldAlert className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-[#111827]">
            Officer access required
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            This console is restricted to municipal officers and administrators.
            Sign in with an officer demo account (9876543211) to explore triage
            workflows.
          </p>
          <Link
            href="/home"
            className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#14325C] px-5 text-sm font-medium text-white"
          >
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
