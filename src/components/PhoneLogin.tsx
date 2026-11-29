"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Lock, Phone, ShieldCheck } from "lucide-react";
import { OtpInput } from "./OtpInput";
import { useAuth } from "./AuthProvider";
import { sendOtp, verifyOtp } from "@/lib/api";
import { AUTH_MODE, setOnboardingSeen } from "@/lib/auth";
import { MOTION_EASE } from "@/lib/motion";

type LoginStep = "phone" | "otp" | "profile";

export function PhoneLogin() {
  const router = useRouter();
  const { setAuthenticatedUser, showToast, user } = useAuth();

  const [step, setStep] = useState<LoginStep>("phone");
  const [countryCode, setCountryCode] = useState("+91");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      router.replace("/home");
    }
  }, [user, router]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const fullPhone = `${countryCode}${mobile.replace(/\D/g, "")}`;

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    const digits = mobile.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(digits) && digits.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      await sendOtp(`${countryCode}${digits}`);
      setOtp("");
      setCountdown(30);
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (codeOverride?: string) => {
    const code = codeOverride ?? otp;
    if (code.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await verifyOtp({
        phone: fullPhone,
        otp: code,
      });

      if (res.requires_profile) {
        setStep("profile");
        return;
      }

      setOnboardingSeen();
      setAuthenticatedUser(res.user);
      showToast(`Welcome back, ${res.user.name}`, "success");
      router.replace("/home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your full name to continue.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await verifyOtp({
        phone: fullPhone,
        otp,
        name: name.trim(),
        area: area.trim(),
      });
      setOnboardingSeen();
      setAuthenticatedUser(res.user);
      showToast(`Welcome, ${res.user.name}`, "success");
      router.replace("/home");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not complete profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || loading) return;
    setError(null);
    setLoading(true);
    try {
      await sendOtp(fullPhone);
      setOtp("");
      setCountdown(30);
      showToast("A new OTP has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8FA] px-4 py-10">
      <div id="firebase-recaptcha-container" />

      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#14325C] text-white shadow-sm">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111827]">
            CivicResolve AI
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Sign in with your mobile number to report or track civic issues
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_3px_rgba(17,24,39,0.05)] sm:p-8">
          <AnimatePresence mode="wait">
            {step === "phone" && (
              <motion.form
                key="phone"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: MOTION_EASE }}
                onSubmit={handleSendOtp}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="mobile-number"
                    className="block text-sm font-medium text-[#111827]"
                  >
                    Mobile number
                  </label>
                  <div className="mt-2 flex gap-2">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="h-12 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 text-sm font-medium text-[#111827]"
                    >
                      <option value="+91">+91 (IN)</option>
                      <option value="+1">+1 (US)</option>
                      <option value="+44">+44 (UK)</option>
                    </select>
                    <div className="relative flex-1">
                      <Phone
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
                        strokeWidth={1.5}
                      />
                      <input
                        id="mobile-number"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="9876543210"
                        value={mobile}
                        onChange={(e) =>
                          setMobile(e.target.value.replace(/\D/g, ""))
                        }
                        className="h-12 w-full rounded-xl border border-[#E5E7EB] bg-white pr-4 pl-10 text-base text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#14325C]"
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/5 px-3.5 py-2.5 text-sm text-[#DC2626]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#14325C] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#0F2647] disabled:opacity-60"
                >
                  <span>{loading ? "Sending OTP..." : "Send OTP"}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>

                {AUTH_MODE === "mock" && (
                  <div className="border-t border-[#E5E7EB] pt-4">
                    <p className="mb-2 text-xs font-medium text-[#4B5563]">
                      Quick demo accounts (OTP: <span className="font-semibold text-[#14325C]">123456</span>)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: "Citizen", num: "9876543210" },
                        { label: "Officer", num: "9876543211" },
                        { label: "Admin", num: "9876543212" },
                      ].map((preset) => (
                        <button
                          key={preset.num}
                          type="button"
                          onClick={() => {
                            setCountryCode("+91");
                            setMobile(preset.num);
                            setError(null);
                          }}
                          className="min-h-[38px] rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-2 text-xs font-medium text-[#111827] hover:border-[#14325C] hover:text-[#14325C]"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.form>
            )}

            {step === "otp" && (
              <motion.div
                key="otp"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: MOTION_EASE }}
                className="space-y-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#111827]">
                      Verify OTP
                    </h2>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      Enter the 6-digit code sent to{" "}
                      <span className="font-medium text-[#111827]">
                        {countryCode} {mobile}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("phone");
                      setError(null);
                    }}
                    className="min-h-[44px] shrink-0 text-xs font-medium text-[#14325C] hover:underline"
                  >
                    Change number
                  </button>
                </div>

                <OtpInput
                  value={otp}
                  onChange={(val) => {
                    setOtp(val);
                    if (error) setError(null);
                  }}
                  onComplete={(code) => void handleVerifyOtp(code)}
                  disabled={loading}
                  error={Boolean(error)}
                />

                {AUTH_MODE === "mock" && (
                  <p className="flex items-center gap-1.5 text-xs text-[#4B5563]">
                    <Lock className="h-3.5 w-3.5 text-[#14325C]" strokeWidth={1.5} />
                    <span>Demo OTP: 123456</span>
                  </p>
                )}

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/5 px-3.5 py-2.5 text-sm text-[#DC2626]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  disabled={loading || otp.length !== 6}
                  onClick={() => void handleVerifyOtp()}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#14325C] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#0F2647] disabled:opacity-60"
                >
                  <span>{loading ? "Verifying..." : "Verify & Continue"}</span>
                </button>

                <div className="flex items-center justify-between text-xs text-[#4B5563]">
                  <span>
                    {countdown > 0
                      ? `Resend OTP in ${countdown}s`
                      : "Didn't receive the code?"}
                  </span>
                  <button
                    type="button"
                    disabled={countdown > 0 || loading}
                    onClick={() => void handleResend()}
                    className="min-h-[44px] font-medium text-[#14325C] hover:underline disabled:text-[#9CA3AF] disabled:no-underline"
                  >
                    Resend OTP
                  </button>
                </div>
              </motion.div>
            )}

            {step === "profile" && (
              <motion.form
                key="profile"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: MOTION_EASE }}
                onSubmit={handleCompleteProfile}
                className="space-y-4"
              >
                <div className="flex items-center gap-2 text-[#14325C]">
                  <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
                  <h2 className="text-lg font-semibold text-[#111827]">
                    Complete your profile
                  </h2>
                </div>
                <p className="text-sm text-[#4B5563]">
                  First-time setup for {countryCode} {mobile}
                </p>

                <div>
                  <label
                    htmlFor="profile-name"
                    className="block text-sm font-medium text-[#111827]"
                  >
                    Full name <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    required
                    placeholder="e.g. Amanpreet Singh"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-xl border border-[#E5E7EB] px-3.5 text-sm text-[#111827] focus:border-[#14325C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-area"
                    className="block text-sm font-medium text-[#111827]"
                  >
                    Area / Ward (optional)
                  </label>
                  <input
                    id="profile-area"
                    type="text"
                    placeholder="e.g. Model Town, Jalandhar"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-xl border border-[#E5E7EB] px-3.5 text-sm text-[#111827] focus:border-[#14325C]"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/5 px-3.5 py-2.5 text-sm text-[#DC2626]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#14325C] px-5 py-3 text-sm font-medium text-white hover:bg-[#0F2647] disabled:opacity-60"
                >
                  {loading ? "Saving..." : "Continue to CivicResolve AI"}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
