import React from "react";
import { Laptop, Smartphone } from "lucide-react";
import type { LoginHistoryEntry } from "@/lib/mockData";

interface LoginHistoryProps {
  entries: LoginHistoryEntry[];
}

export function LoginHistory({ entries }: LoginHistoryProps) {
  return (
    <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#111827]">
            Login activity
          </h3>
          <p className="text-xs text-[#4B5563]">
            Last {Math.min(10, entries.length)} verified OTP sessions
          </p>
        </div>
      </div>

      <ul className="divide-y divide-[#E5E7EB]">
        {entries.slice(0, 10).map((entry) => {
          const isMobile = /phone|iphone|android/i.test(entry.device);
          const Icon = isMobile ? Smartphone : Laptop;

          return (
            <li
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#14325C]">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-[#111827]">
                      {entry.device} · {entry.browser}
                    </p>
                    {entry.is_current && (
                      <span className="rounded-full border border-[#14325C]/25 bg-[#14325C]/10 px-2 py-0.5 text-[11px] font-semibold text-[#14325C]">
                        this device
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#4B5563]">{entry.location}</p>
                </div>
              </div>

              <time className="text-xs text-[#4B5563]">
                {new Date(entry.timestamp).toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
