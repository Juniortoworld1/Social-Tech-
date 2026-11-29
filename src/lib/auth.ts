import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from "firebase/auth";
import type { UserProfile } from "./mockData";

export const AUTH_MODE =
  (process.env.NEXT_PUBLIC_AUTH_MODE as "mock" | "firebase") || "mock";

export const SESSION_TOKEN_KEY = "civicresolve_session_token";
export const ONBOARDING_SEEN_KEY = "civicresolve_onboarding_seen";
export const SIDEBAR_COLLAPSED_KEY = "civicresolve_sidebar_collapsed";
export const USER_PROFILE_KEY = "civicresolve_user_profile";
export const LANGUAGE_KEY = "civicresolve_language";

export function isOnboardingSeen(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(ONBOARDING_SEEN_KEY) === "true";
}

export function setOnboardingSeen(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ONBOARDING_SEEN_KEY, "true");
  document.cookie = `${ONBOARDING_SEEN_KEY}=true; path=/; max-age=31536000; SameSite=Lax`;
}

export function getSessionToken(): string | null {
  if (typeof window === "undefined") return null;
  const fromStorage = localStorage.getItem(SESSION_TOKEN_KEY);
  if (fromStorage) return fromStorage;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${SESSION_TOKEN_KEY}=([^;]*)`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

export function setSessionToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SESSION_TOKEN_KEY, token);
  document.cookie = `${SESSION_TOKEN_KEY}=${encodeURIComponent(
    token
  )}; path=/; max-age=604800; SameSite=Lax`;
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_TOKEN_KEY);
  localStorage.removeItem(USER_PROFILE_KEY);
  document.cookie = `${SESSION_TOKEN_KEY}=; path=/; max-age=0; SameSite=Lax`;
}

export function getStoredUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function setStoredUser(user: UserProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
}

export function maskPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\s+/g, "");
  if (cleaned.length < 6) return cleaned;
  const prefix = cleaned.slice(0, 5);
  const suffix = cleaned.slice(-3);
  return `${prefix.slice(0, 3)} ${prefix.slice(3)}XXXXX${suffix}`;
}

export function detectDeviceBrowser(): { device: string; browser: string } {
  if (typeof navigator === "undefined") {
    return { device: "Desktop", browser: "Browser" };
  }
  const ua = navigator.userAgent;
  let device = "Desktop";
  if (/Android/i.test(ua)) device = "Android Phone";
  else if (/iPhone|iPad|iPod/i.test(ua)) device = "iPhone";
  else if (/Windows/i.test(ua)) device = "Windows Desktop";
  else if (/Macintosh/i.test(ua)) device = "Mac Desktop";
  else if (/Linux/i.test(ua)) device = "Linux Desktop";

  let browser = "Browser";
  if (/Edg\//i.test(ua)) browser = "Microsoft Edge";
  else if (/Chrome\//i.test(ua)) browser = "Google Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Mozilla Firefox";
  else if (/Safari\//i.test(ua)) browser = "Apple Safari";

  return { device, browser };
}

// Optional Firebase Phone Auth integration when NEXT_PUBLIC_AUTH_MODE=firebase
let firebaseApp: FirebaseApp | null = null;
let recaptchaVerifier: RecaptchaVerifier | null = null;
let confirmationResult: ConfirmationResult | null = null;

function getFirebaseApp(): FirebaseApp {
  if (firebaseApp) return firebaseApp;
  const apps = getApps();
  if (apps.length > 0) {
    firebaseApp = apps[0];
    return firebaseApp;
  }
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  if (!config.apiKey || !config.projectId) {
    throw new Error(
      "Firebase credentials are missing. Switch NEXT_PUBLIC_AUTH_MODE=mock or configure Firebase env variables."
    );
  }
  firebaseApp = initializeApp(config);
  return firebaseApp;
}

export async function sendFirebaseOtp(
  fullPhone: string,
  containerId = "firebase-recaptcha-container"
): Promise<void> {
  const app = getFirebaseApp();
  const auth = getAuth(app);

  if (recaptchaVerifier) {
    recaptchaVerifier.clear();
    recaptchaVerifier = null;
  }

  recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    size: "invisible",
  });

  confirmationResult = await signInWithPhoneNumber(
    auth,
    fullPhone,
    recaptchaVerifier
  );
}

export async function confirmFirebaseOtp(otpCode: string): Promise<string> {
  if (!confirmationResult) {
    throw new Error("OTP session expired. Please request a new OTP.");
  }
  const credential = await confirmationResult.confirm(otpCode);
  return credential.user.getIdToken();
}
