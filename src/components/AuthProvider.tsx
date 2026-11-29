"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";
import {
  clearSession,
  getSessionToken,
  getStoredUser,
  LANGUAGE_KEY,
  setStoredUser,
} from "@/lib/auth";
import { getMe, updateMe } from "@/lib/api";
import { getDictionary, type Language } from "@/lib/i18n";
import type { UserProfile } from "@/lib/mockData";

interface ToastMessage {
  id: number;
  text: string;
  variant?: "default" | "error" | "success";
}

interface AuthContextValue {
  user: UserProfile | null;
  isReady: boolean;
  language: Language;
  t: ReturnType<typeof getDictionary>;
  setLanguage: (lang: Language) => Promise<void>;
  setAuthenticatedUser: (user: UserProfile) => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
  showToast: (text: string, variant?: ToastMessage["variant"]) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [language, setLanguageState] = useState<Language>("en");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, variant: ToastMessage["variant"] = "default") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, text, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      const savedLang = localStorage.getItem(LANGUAGE_KEY) as Language | null;
      if (
        active &&
        (savedLang === "en" || savedLang === "hi" || savedLang === "pa")
      ) {
        setLanguageState(savedLang);
      }

      const token = getSessionToken();
      const cached = getStoredUser();

      if (!token) {
        if (active) {
          setUser(null);
          setIsReady(true);
        }
        return;
      }

      if (cached) {
        if (active) {
          setUser(cached);
          if (cached.language) {
            setLanguageState(cached.language);
          }
          setIsReady(true);
        }
        return;
      }

      try {
        const profile = await getMe();
        if (!active) return;
        setUser(profile);
        setStoredUser(profile);
        if (profile.language) {
          setLanguageState(profile.language);
        }
      } catch {
        clearSession();
        if (active) setUser(null);
      } finally {
        if (active) setIsReady(true);
      }
    };

    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback(
    async (lang: Language) => {
      setLanguageState(lang);
      localStorage.setItem(LANGUAGE_KEY, lang);
      if (user) {
        try {
          const updated = await updateMe({ language: lang });
          setUser(updated);
        } catch {
          // keep local language selection even if network fails
        }
      }
    },
    [user]
  );

  const setAuthenticatedUser = useCallback((nextUser: UserProfile) => {
    setUser(nextUser);
    setStoredUser(nextUser);
    if (nextUser.language) {
      setLanguageState(nextUser.language);
      localStorage.setItem(LANGUAGE_KEY, nextUser.language);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const profile = await getMe();
    setUser(profile);
    setStoredUser(profile);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const t = useMemo(() => getDictionary(language), [language]);

  return (
    <MotionConfig reducedMotion="user">
      <AuthContext.Provider
        value={{
          user,
          isReady,
          language,
          t,
          setLanguage,
          setAuthenticatedUser,
          refreshUser,
          logout,
          showToast,
        }}
      >
        {children}

        {/* Accessible live toast region */}
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm font-medium shadow-[0_8px_24px_rgba(17,24,39,0.1)] transition-all ${
                toast.variant === "error"
                  ? "border-[#DC2626]/30 bg-white text-[#DC2626]"
                  : toast.variant === "success"
                  ? "border-[#16A34A]/30 bg-white text-[#111827]"
                  : "border-[#E5E7EB] bg-white text-[#111827]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {toast.variant === "success" && (
                  <span
                    className="h-2 w-2 rounded-full bg-[#16A34A]"
                    aria-hidden="true"
                  />
                )}
                {toast.variant === "error" && (
                  <span
                    className="h-2 w-2 rounded-full bg-[#DC2626]"
                    aria-hidden="true"
                  />
                )}
                <span>{toast.text}</span>
              </div>
            </div>
          ))}
        </div>
      </AuthContext.Provider>
    </MotionConfig>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
