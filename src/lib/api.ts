import {
  ALL_DEPARTMENTS,
  DEPARTMENT_BY_CATEGORY,
  INITIAL_LOGIN_HISTORY,
  INITIAL_MOCK_COMPLAINTS,
  MOCK_USERS,
  type Complaint,
  type ComplaintCategory,
  type ComplaintPriority,
  type ComplaintStatus,
  type LoginHistoryEntry,
  type PublicMapComplaint,
  type UserProfile,
} from "./mockData";
import {
  AUTH_MODE,
  confirmFirebaseOtp,
  detectDeviceBrowser,
  getSessionToken,
  getStoredUser,
  maskPhoneNumber,
  sendFirebaseOtp,
  setSessionToken,
  setStoredUser,
} from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

const COMPLAINTS_STORAGE_KEY = "civicresolve_mock_complaints_v1";
const LOGIN_HISTORY_STORAGE_KEY = "civicresolve_mock_logins_v1";
const MOCK_USERS_STORAGE_KEY = "civicresolve_mock_users_v1";

function loadMockComplaints(): Complaint[] {
  if (typeof window === "undefined") return INITIAL_MOCK_COMPLAINTS;
  const raw = localStorage.getItem(COMPLAINTS_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(
      COMPLAINTS_STORAGE_KEY,
      JSON.stringify(INITIAL_MOCK_COMPLAINTS)
    );
    return INITIAL_MOCK_COMPLAINTS;
  }
  try {
    return JSON.parse(raw) as Complaint[];
  } catch {
    return INITIAL_MOCK_COMPLAINTS;
  }
}

function saveMockComplaints(list: Complaint[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(COMPLAINTS_STORAGE_KEY, JSON.stringify(list));
}

function loadMockUsers(): Record<string, UserProfile> {
  if (typeof window === "undefined") return MOCK_USERS;
  const raw = localStorage.getItem(MOCK_USERS_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(MOCK_USERS));
    return { ...MOCK_USERS };
  }
  try {
    return JSON.parse(raw) as Record<string, UserProfile>;
  } catch {
    return { ...MOCK_USERS };
  }
}

function saveMockUsers(users: Record<string, UserProfile>): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(users));
}

function loadMockLoginHistory(): LoginHistoryEntry[] {
  if (typeof window === "undefined") return INITIAL_LOGIN_HISTORY;
  const raw = localStorage.getItem(LOGIN_HISTORY_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(
      LOGIN_HISTORY_STORAGE_KEY,
      JSON.stringify(INITIAL_LOGIN_HISTORY)
    );
    return INITIAL_LOGIN_HISTORY;
  }
  try {
    return JSON.parse(raw) as LoginHistoryEntry[];
  } catch {
    return INITIAL_LOGIN_HISTORY;
  }
}

function saveMockLoginHistory(entries: LoginHistoryEntry[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOGIN_HISTORY_STORAGE_KEY, JSON.stringify(entries));
}

async function fetchBackend<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getSessionToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { detail?: string; message?: string };
      message = body.detail || body.message || message;
    } catch {
      // ignore parse failure
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Mock OTP attempt & expiry tracking in memory
const otpState: {
  phone: string;
  sentAt: number;
  attempts: number;
} = {
  phone: "",
  sentAt: 0,
  attempts: 0,
};

export interface SendOtpResponse {
  ok: boolean;
  is_new_user: boolean;
  expires_in_seconds: number;
}

export async function sendOtp(phone: string): Promise<SendOtpResponse> {
  if (AUTH_MODE === "firebase") {
    await sendFirebaseOtp(phone);
    return { ok: true, is_new_user: false, expires_in_seconds: 120 };
  }

  if (!USE_MOCK) {
    return fetchBackend<SendOtpResponse>("/auth/send-otp", {
      method: "POST",
      body: JSON.stringify({ phone }),
    });
  }

  await delay(350);
  otpState.phone = phone;
  otpState.sentAt = Date.now();
  otpState.attempts = 0;

  const users = loadMockUsers();
  return {
    ok: true,
    is_new_user: !users[phone],
    expires_in_seconds: 180,
  };
}

export interface VerifyOtpPayload {
  phone: string;
  otp: string;
  name?: string;
  area?: string;
}

export interface VerifyOtpResponse {
  token: string;
  user: UserProfile;
  requires_profile: boolean;
}

export async function verifyOtp(
  payload: VerifyOtpPayload
): Promise<VerifyOtpResponse> {
  if (AUTH_MODE === "firebase") {
    const firebaseIdToken = await confirmFirebaseOtp(payload.otp);
    const result = await fetchBackend<VerifyOtpResponse>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({
        firebase_token: firebaseIdToken,
        phone: payload.phone,
        name: payload.name,
        area: payload.area,
      }),
    });
    setSessionToken(result.token);
    setStoredUser(result.user);
    return result;
  }

  if (!USE_MOCK) {
    const result = await fetchBackend<VerifyOtpResponse>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setSessionToken(result.token);
    setStoredUser(result.user);
    return result;
  }

  await delay(400);

  if (otpState.attempts >= 5) {
    throw new Error("Too many incorrect OTP attempts. Please request a new OTP.");
  }

  if (otpState.sentAt && Date.now() - otpState.sentAt > 180_000) {
    throw new Error("OTP has expired. Please tap Resend OTP.");
  }

  if (payload.otp === "000000") {
    throw new Error("OTP has expired. Please request a fresh code.");
  }

  if (payload.otp !== "123456") {
    otpState.attempts += 1;
    throw new Error(
      `Invalid OTP. Please enter 123456 in mock mode (${5 - otpState.attempts} attempts left).`
    );
  }

  const users = loadMockUsers();
  let user = users[payload.phone];

  if (!user) {
    if (!payload.name?.trim()) {
      return {
        token: "",
        user: {
          id: "",
          name: "",
          phone: payload.phone,
          masked_phone: maskPhoneNumber(payload.phone),
          role: "citizen",
          area: "",
          language: "en",
          member_since: new Date().toISOString(),
        },
        requires_profile: true,
      };
    }

    user = {
      id: `usr-citizen-${Date.now()}`,
      name: payload.name.trim(),
      phone: payload.phone,
      masked_phone: maskPhoneNumber(payload.phone),
      role: "citizen",
      area: payload.area?.trim() || "Model Town, Jalandhar",
      language: "en",
      member_since: new Date().toISOString(),
    };
    users[payload.phone] = user;
    saveMockUsers(users);
  }

  const token = `mock-jwt-${user.id}-${Date.now()}`;
  setSessionToken(token);
  setStoredUser(user);

  // Record login event
  const { device, browser } = detectDeviceBrowser();
  const prevLogins = loadMockLoginHistory().map((entry) => ({
    ...entry,
    is_current: false,
  }));
  const newLogin: LoginHistoryEntry = {
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    device,
    browser,
    location: user.area.split(",")[0] + ", PB",
    is_current: true,
  };
  saveMockLoginHistory([newLogin, ...prevLogins].slice(0, 10));

  return { token, user, requires_profile: false };
}

export async function getMe(): Promise<UserProfile> {
  if (!USE_MOCK) {
    return fetchBackend<UserProfile>("/me");
  }
  await delay(120);
  const stored = getStoredUser();
  if (stored) return stored;
  throw new Error("Not authenticated");
}

export async function updateMe(
  patch: Partial<Pick<UserProfile, "name" | "area" | "language">>
): Promise<UserProfile> {
  if (!USE_MOCK) {
    const updated = await fetchBackend<UserProfile>("/me", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    setStoredUser(updated);
    return updated;
  }

  await delay(250);
  const current = getStoredUser();
  if (!current) throw new Error("Not authenticated");

  const updated: UserProfile = { ...current, ...patch };
  setStoredUser(updated);

  const users = loadMockUsers();
  if (users[updated.phone]) {
    users[updated.phone] = updated;
    saveMockUsers(users);
  }
  return updated;
}

export async function getMyLoginHistory(): Promise<LoginHistoryEntry[]> {
  if (!USE_MOCK) {
    return fetchBackend<LoginHistoryEntry[]>("/me/login-history");
  }
  await delay(150);
  return loadMockLoginHistory();
}

export async function getMyComplaints(): Promise<Complaint[]> {
  if (!USE_MOCK) {
    return fetchBackend<Complaint[]>("/me/complaints");
  }
  await delay(200);
  const me = getStoredUser();
  if (!me) return [];
  return loadMockComplaints()
    .filter((c) => c.created_by === me.id)
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
}

export async function getMapComplaints(): Promise<PublicMapComplaint[]> {
  if (!USE_MOCK) {
    return fetchBackend<PublicMapComplaint[]>("/complaints/map");
  }
  await delay(200);
  const me = getStoredUser();
  return loadMockComplaints().map((c) => ({
    id: c.id,
    complaint_id: c.complaint_id,
    text: c.text,
    image_url: c.image_url,
    lat: c.lat,
    lng: c.lng,
    area: c.area,
    category: c.category,
    priority: c.priority,
    priority_score: c.priority_score,
    department: c.department,
    status: c.status,
    overdue: c.overdue,
    report_count: c.report_count,
    created_at: c.created_at,
    is_mine: Boolean(me && c.created_by === me.id),
  }));
}

export interface ComplaintFilters {
  status?: string;
  category?: string;
  priority?: string;
  search?: string;
}

export async function getComplaints(
  filters: ComplaintFilters = {}
): Promise<Complaint[]> {
  if (!USE_MOCK) {
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.category) params.set("category", filters.category);
    if (filters.priority) params.set("priority", filters.priority);
    if (filters.search) params.set("search", filters.search);
    return fetchBackend<Complaint[]>(`/complaints?${params.toString()}`);
  }

  await delay(200);
  let items = loadMockComplaints();
  if (filters.status && filters.status !== "All") {
    items = items.filter((c) => c.status === filters.status);
  }
  if (filters.category && filters.category !== "All") {
    items = items.filter((c) => c.category === filters.category);
  }
  if (filters.priority && filters.priority !== "All") {
    items = items.filter((c) => c.priority === filters.priority);
  }
  if (filters.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (c) =>
        c.complaint_id.toLowerCase().includes(q) ||
        c.text.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }

  return items.sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function getComplaintById(id: string): Promise<Complaint | null> {
  if (!USE_MOCK) {
    return fetchBackend<Complaint>(`/complaints/${id}`);
  }
  await delay(150);
  const all = loadMockComplaints();
  return (
    all.find(
      (c) =>
        c.id.toLowerCase() === id.toLowerCase() ||
        c.complaint_id.toLowerCase() === id.toLowerCase()
    ) || null
  );
}

export interface CreateComplaintInput {
  text: string;
  image_url: string;
  image_public_id: string;
  lat: number;
  lng: number;
  area: string;
}

function classifyTextMock(text: string): {
  category: ComplaintCategory;
  priority: ComplaintPriority;
  severity: number;
  reason: string;
} {
  const lower = text.toLowerCase();
  let category: ComplaintCategory = "Road";
  if (/garbage|waste|trash|bin|dump|कचरा|ਕੂੜਾ/.test(lower)) {
    category = "Garbage";
  } else if (/drain|sewer|manhole|flood|waterlog|नाली|ਸੀਵਰੇਜ/.test(lower)) {
    category = "Drainage";
  } else if (/light|lamp|dark|pole|स्ट्रीटलाइट|ਲਾਈਟ/.test(lower)) {
    category = "Streetlight";
  } else if (/water|pipe|leak|tap|supply|पानी|ਪਾਣੀ/.test(lower)) {
    category = "Water";
  }

  const urgentMatch =
    /urgent|accident|danger|school|hospital|open manhole|broken|burst|overflow|flood|खतरा|ਟੁੱਟਿਆ/.test(
      lower
    );

  const priority: ComplaintPriority = urgentMatch
    ? "High"
    : text.length > 70
    ? "Medium"
    : "Low";
  const severity = priority === "High" ? 9 : priority === "Medium" ? 6 : 3;

  const reason =
    priority === "High"
      ? `High commuter/public-safety hazard detected in ${category.toLowerCase()} description near active zone.`
      : priority === "Medium"
      ? `Moderate civic service disruption in ${category.toLowerCase()} infrastructure; queued for scheduled repair.`
      : `Routine ${category.toLowerCase()} maintenance request routed to area inspection team.`;

  return { category, priority, severity, reason };
}

function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function createComplaint(
  input: CreateComplaintInput
): Promise<Complaint> {
  if (!USE_MOCK) {
    return fetchBackend<Complaint>("/complaints", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  // Simulate ~800ms AI analysis delay in mock mode
  await delay(800);

  const all = loadMockComplaints();
  const me = getStoredUser();
  const analysis = classifyTextMock(input.text);
  const department = DEPARTMENT_BY_CATEGORY[analysis.category];

  // Check for nearby open complaint of same category within 250m
  const nearbyDuplicate = all.find(
    (c) =>
      c.status !== "Resolved" &&
      c.category === analysis.category &&
      haversineMeters(c.lat, c.lng, input.lat, input.lng) <= 250
  );

  const nextNum = String(all.length + 1).padStart(4, "0");
  const complaintId = `GRV-2026-${nextNum}`;
  const now = new Date();
  const slaHours =
    analysis.priority === "High"
      ? 24
      : analysis.priority === "Medium"
      ? 72
      : 120;

  let reportCount = 1;
  if (nearbyDuplicate) {
    nearbyDuplicate.report_count += 1;
    reportCount = nearbyDuplicate.report_count;
  }

  const breakdown = {
    severity:
      analysis.priority === "High" ? 35 : analysis.priority === "Medium" ? 23 : 13,
    safetyImpact:
      analysis.priority === "High" ? 22 : analysis.priority === "Medium" ? 15 : 8,
    slaUrgency: analysis.priority === "High" ? 17 : 10,
    communityReports: Math.min(15, reportCount * 5),
  };

  const priorityScore = Math.min(
    99,
    breakdown.severity +
      breakdown.safetyImpact +
      breakdown.slaUrgency +
      breakdown.communityReports
  );

  const newComplaint: Complaint = {
    id: `cmp-${nextNum}`,
    complaint_id: complaintId,
    text: input.text,
    image_url: input.image_url,
    image_public_id: input.image_public_id,
    lat: input.lat,
    lng: input.lng,
    area: input.area || "Jalandhar Municipal Limit",
    category: analysis.category,
    severity: analysis.severity,
    priority: analysis.priority,
    priority_score: priorityScore,
    priority_reason: analysis.reason,
    priority_breakdown: breakdown,
    department,
    status: "Submitted",
    sla_due_at: new Date(now.getTime() + slaHours * 3600 * 1000).toISOString(),
    overdue: false,
    duplicate_of: nearbyDuplicate ? nearbyDuplicate.complaint_id : null,
    report_count: 1,
    created_by: me?.id || "usr-citizen-01",
    created_at: now.toISOString(),
    resolved_at: null,
    status_history: [
      {
        status: "Submitted",
        timestamp: now.toISOString(),
        actor: "Citizen Portal",
        note: "Complaint submitted; AI triage assigned category, urgency, and department.",
      },
    ],
  };

  saveMockComplaints([newComplaint, ...all]);
  return newComplaint;
}

export async function updateComplaintStatus(
  id: string,
  status: ComplaintStatus,
  note?: string
): Promise<Complaint> {
  if (!USE_MOCK) {
    return fetchBackend<Complaint>(`/complaints/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, note }),
    });
  }

  await delay(300);
  const all = loadMockComplaints();
  const target = all.find(
    (c) => c.id === id || c.complaint_id === id
  );
  if (!target) throw new Error("Complaint not found");

  const me = getStoredUser();
  const nowIso = new Date().toISOString();
  target.status = status;
  if (status === "Resolved") {
    target.resolved_at = nowIso;
    target.overdue = false;
  }
  if (note?.trim()) {
    target.officer_note = note.trim();
  }
  target.status_history = [
    ...target.status_history,
    {
      status,
      timestamp: nowIso,
      actor: me ? `${me.name} (${me.role})` : "Municipal Officer",
      note:
        note?.trim() ||
        `Status updated to ${status} via Officer Console.`,
    },
  ];

  saveMockComplaints(all);
  return { ...target };
}

export async function updateComplaintDepartment(
  id: string,
  department: string
): Promise<Complaint> {
  if (!USE_MOCK) {
    return fetchBackend<Complaint>(`/complaints/${id}/department`, {
      method: "PATCH",
      body: JSON.stringify({ department }),
    });
  }

  await delay(250);
  const all = loadMockComplaints();
  const target = all.find(
    (c) => c.id === id || c.complaint_id === id
  );
  if (!target) throw new Error("Complaint not found");

  const me = getStoredUser();
  target.department = department;
  target.status_history = [
    ...target.status_history,
    {
      status: target.status,
      timestamp: new Date().toISOString(),
      actor: me ? `${me.name} (${me.role})` : "Municipal Officer",
      note: `Department reassigned to ${department}.`,
    },
  ];
  saveMockComplaints(all);
  return { ...target };
}

export interface DashboardStats {
  total: number;
  resolved: number;
  open: number;
  highPriorityOrOverdue: number;
  avgResolutionHours: number;
  slaCompliancePct: number;
  byCategory: { category: ComplaintCategory; total: number; resolved: number }[];
  byDepartment: { department: string; open: number; resolved: number }[];
  weeklyTrend: { day: string; submitted: number; resolved: number }[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  if (!USE_MOCK) {
    return fetchBackend<DashboardStats>("/dashboard/stats");
  }

  await delay(220);
  const all = loadMockComplaints();
  const resolved = all.filter((c) => c.status === "Resolved").length;
  const open = all.length - resolved;
  const highPriorityOrOverdue = all.filter(
    (c) => c.status !== "Resolved" && (c.priority === "High" || c.overdue)
  ).length;

  const categories: ComplaintCategory[] = [
    "Road",
    "Garbage",
    "Drainage",
    "Streetlight",
    "Water",
  ];

  const byCategory = categories.map((category) => {
    const group = all.filter((c) => c.category === category);
    return {
      category,
      total: group.length,
      resolved: group.filter((c) => c.status === "Resolved").length,
    };
  });

  const byDepartment = ALL_DEPARTMENTS.map((dept) => {
    const group = all.filter((c) => c.department === dept);
    return {
      department: dept.replace(" Engineering Wing", "").replace(" Management Cell", "").replace(" Division", "").replace(" Dept", "").replace(" Board", ""),
      open: group.filter((c) => c.status !== "Resolved").length,
      resolved: group.filter((c) => c.status === "Resolved").length,
    };
  });

  const weeklyTrend = [
    { day: "Mon", submitted: 8, resolved: 6 },
    { day: "Tue", submitted: 11, resolved: 8 },
    { day: "Wed", submitted: 9, resolved: 10 },
    { day: "Thu", submitted: 12, resolved: 9 },
    { day: "Fri", submitted: 10, resolved: 11 },
    { day: "Sat", submitted: 6, resolved: 7 },
    { day: "Sun", submitted: 4, resolved: 5 },
  ];

  return {
    total: all.length,
    resolved,
    open,
    highPriorityOrOverdue,
    avgResolutionHours: 28,
    slaCompliancePct: Math.round(
      ((all.length - all.filter((c) => c.overdue).length) / all.length) * 100
    ),
    byCategory,
    byDepartment,
    weeklyTrend,
  };
}

export async function getHeatmapPoints(): Promise<
  Array<{ lat: number; lng: number; intensity: number }>
> {
  if (!USE_MOCK) {
    return fetchBackend("/dashboard/heatmap");
  }
  await delay(150);
  return loadMockComplaints().map((c) => ({
    lat: c.lat,
    lng: c.lng,
    intensity:
      c.status === "Resolved"
        ? 0.25
        : c.priority === "High" || c.overdue
        ? 1.0
        : 0.65,
  }));
}

export function getMarkerColorGroup(c: {
  status: ComplaintStatus;
  priority: ComplaintPriority;
  overdue: boolean;
}): "green" | "red" | "yellow" {
  if (c.status === "Resolved") return "green";
  if (c.priority === "High" || c.overdue) return "red";
  return "yellow";
}
