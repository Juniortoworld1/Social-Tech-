export type ComplaintCategory =
  | "Road"
  | "Garbage"
  | "Drainage"
  | "Streetlight"
  | "Water";

export type ComplaintStatus =
  | "Submitted"
  | "Assigned"
  | "In Progress"
  | "Resolved";

export type ComplaintPriority = "High" | "Medium" | "Low";

export type UserRole = "citizen" | "officer" | "admin";

export interface StatusHistoryEntry {
  status: ComplaintStatus;
  timestamp: string;
  actor: string;
  note: string;
}

export interface PriorityBreakdown {
  severity: number; // max 40
  safetyImpact: number; // max 25
  slaUrgency: number; // max 20
  communityReports: number; // max 15
}

export interface Complaint {
  id: string;
  complaint_id: string;
  text: string;
  image_url: string;
  image_public_id: string;
  lat: number;
  lng: number;
  area: string;
  category: ComplaintCategory;
  severity: number; // 1-10
  priority: ComplaintPriority;
  priority_score: number; // 0-100
  priority_reason: string;
  priority_breakdown: PriorityBreakdown;
  department: string;
  status: ComplaintStatus;
  sla_due_at: string;
  overdue: boolean;
  duplicate_of: string | null;
  report_count: number;
  created_by: string;
  created_at: string;
  resolved_at: string | null;
  officer_note?: string;
  status_history: StatusHistoryEntry[];
}

export interface PublicMapComplaint {
  id: string;
  complaint_id: string;
  text: string;
  image_url: string;
  lat: number;
  lng: number;
  area: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  priority_score: number;
  department: string;
  status: ComplaintStatus;
  overdue: boolean;
  report_count: number;
  created_at: string;
  is_mine: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  masked_phone: string;
  role: UserRole;
  area: string;
  language: "en" | "hi" | "pa";
  member_since: string;
}

export interface LoginHistoryEntry {
  id: string;
  timestamp: string;
  device: string;
  browser: string;
  location: string;
  is_current: boolean;
}

export const DEPARTMENT_BY_CATEGORY: Record<ComplaintCategory, string> = {
  Road: "Roads & Bridges Engineering Wing",
  Garbage: "Solid Waste Management Cell",
  Drainage: "Stormwater & Sewerage Division",
  Streetlight: "Municipal Electrical & Lighting Dept",
  Water: "Water Supply & Distribution Board",
};

export const ALL_DEPARTMENTS = Object.values(DEPARTMENT_BY_CATEGORY);

export const MOCK_USERS: Record<string, UserProfile> = {
  "+919876543210": {
    id: "usr-citizen-01",
    name: "Priya Sharma",
    phone: "+919876543210",
    masked_phone: "+91 98XXXXX210",
    role: "citizen",
    area: "Model Town, Jalandhar",
    language: "en",
    member_since: "2025-08-14T09:30:00.000Z",
  },
  "+919876543211": {
    id: "usr-officer-01",
    name: "Rajesh Kumar",
    phone: "+919876543211",
    masked_phone: "+91 98XXXXX211",
    role: "officer",
    area: "Municipal Corporation Zone B, Jalandhar",
    language: "en",
    member_since: "2024-03-10T08:00:00.000Z",
  },
  "+919876543212": {
    id: "usr-admin-01",
    name: "Simranjit Kaur",
    phone: "+919876543212",
    masked_phone: "+91 98XXXXX212",
    role: "admin",
    area: "City Command Center, Jalandhar",
    language: "en",
    member_since: "2023-11-01T08:00:00.000Z",
  },
};

export const INITIAL_LOGIN_HISTORY: LoginHistoryEntry[] = [
  {
    id: "log-1",
    timestamp: "2026-11-28T18:10:00.000Z",
    device: "Windows Desktop",
    browser: "Chrome 131",
    location: "Jalandhar, PB",
    is_current: true,
  },
  {
    id: "log-2",
    timestamp: "2026-11-26T09:42:00.000Z",
    device: "Android Phone",
    browser: "Chrome Mobile",
    location: "Jalandhar, PB",
    is_current: false,
  },
  {
    id: "log-3",
    timestamp: "2026-11-22T14:15:00.000Z",
    device: "Windows Desktop",
    browser: "Edge 131",
    location: "Jalandhar, PB",
    is_current: false,
  },
  {
    id: "log-4",
    timestamp: "2026-11-17T20:05:00.000Z",
    device: "Android Phone",
    browser: "Chrome Mobile",
    location: "Ludhiana, PB",
    is_current: false,
  },
  {
    id: "log-5",
    timestamp: "2026-11-10T11:22:00.000Z",
    device: "iPhone",
    browser: "Safari Mobile",
    location: "Jalandhar, PB",
    is_current: false,
  },
];

const LOCALITIES = [
  { area: "Model Town, Jalandhar", lat: 31.3095, lng: 75.5736 },
  { area: "Civil Lines, Jalandhar", lat: 31.3218, lng: 75.5794 },
  { area: "Urban Estate Phase I, Jalandhar", lat: 31.2952, lng: 75.5881 },
  { area: "Urban Estate Phase II, Jalandhar", lat: 31.2886, lng: 75.5945 },
  { area: "Maqsudan Chowk, Jalandhar", lat: 31.3514, lng: 75.5458 },
  { area: "Nakodar Road, Jalandhar", lat: 31.3142, lng: 75.5582 },
  { area: "Ladowali Road, Jalandhar", lat: 31.3267, lng: 75.5912 },
  { area: "Basti Sheikh, Jalandhar", lat: 31.3128, lng: 75.5469 },
  { area: "Rama Mandi, Jalandhar", lat: 31.3046, lng: 75.6224 },
  { area: "Phagwara Gate, Jalandhar", lat: 31.3315, lng: 75.5761 },
  { area: "Garha Road, Jalandhar", lat: 31.3018, lng: 75.5827 },
  { area: "Adarsh Nagar, Jalandhar", lat: 31.3292, lng: 75.5653 },
  { area: "GTB Nagar, Jalandhar", lat: 31.3071, lng: 75.5665 },
  { area: "Mota Singh Nagar, Jalandhar", lat: 31.3011, lng: 75.5924 },
  { area: "Shastri Nagar, Jalandhar", lat: 31.3348, lng: 75.5692 },
  { area: "Chotti Baradari, Jalandhar", lat: 31.3174, lng: 75.5942 },
  { area: "Jalandhar Cantt", lat: 31.2899, lng: 75.6191 },
  { area: "Rainak Bazar, Jalandhar", lat: 31.3264, lng: 75.5718 },
  { area: "Pathankot Chowk, Jalandhar", lat: 31.3602, lng: 75.5637 },
  { area: "PPR Market, Mithapur Road", lat: 31.2983, lng: 75.5732 },
];

const CATEGORY_IMAGES: Record<ComplaintCategory, string> = {
  Road: "/mock-issues/road.svg",
  Garbage: "/mock-issues/garbage.svg",
  Drainage: "/mock-issues/drainage.svg",
  Streetlight: "/mock-issues/streetlight.svg",
  Water: "/mock-issues/water.svg",
};

const TEXT_SAMPLES: Record<ComplaintCategory, string[]> = {
  Road: [
    "Deep pothole near main bus stop causing two-wheeler skids during evening traffic.",
    "सड़क के बीच बड़ा गड्ढा है, बारिश के बाद पानी भर जाता है और दुर्घटना का खतरा है।",
    "ਮੁੱਖ ਬਾਜ਼ਾਰ ਵਾਲੀ ਸੜਕ ਟੁੱਟੀ ਹੋਈ ਹੈ, ਵਾਹਨਾਂ ਨੂੰ ਲੰਘਣ ਵਿੱਚ ਬਹੁਤ ਦਿੱਕਤ ਆ ਰਹੀ ਹੈ।",
    "Damaged road edge and missing speed-breaker signage outside Government School.",
  ],
  Garbage: [
    "Community waste bin overflowing onto footpath for 4 days; stray cattle scattering trash.",
    "कॉलोनी के कोने में कचरे का ढेर लगा है, दुर्गंध से लोगों का निकलना मुश्किल है।",
    "ਮੁਹੱਲੇ ਦੇ ਬਾਹਰ ਕੂੜਾ ਨਹੀਂ ਚੁੱਕਿਆ ਗਿਆ, ਬਦਬੂ ਅਤੇ ਮੱਖੀਆਂ ਕਾਰਨ ਬੀਮਾਰੀ ਦਾ ਡਰ ਹੈ।",
    "Uncollected segregated waste sacks piling up near vegetable market lane.",
  ],
  Drainage: [
    "Blocked stormwater drain overflowing onto residential street after morning showers.",
    "नाली पूरी तरह जाम है और गंदा पानी घरों के बाहर जमा हो रहा है।",
    "ਸੀਵਰੇਜ ਦਾ ਢੱਕਣ ਟੁੱਟਿਆ ਹੋਇਆ ਹੈ ਅਤੇ ਗੰਦਾ ਪਾਣੀ ਗਲੀ ਵਿੱਚ ਵਹਿ ਰਿਹਾ ਹੈ।",
    "Open manhole grating dislodged near crossing; urgent safety hazard for pedestrians.",
  ],
  Streetlight: [
    "Row of 6 LED streetlights non-functional along stretch near hospital intersection.",
    "पिछले तीन दिनों से स्ट्रीटलाइट बंद है, रात में अंधेरा रहने से असुरक्षा महसूस होती है।",
    "ਪਾਰਕ ਦੇ ਨੇੜੇ ਸਟ੍ਰੀਟ ਲਾਈਟਾਂ ਬੰਦ ਹਨ, ਸ਼ਾਮ ਨੂੰ ਪੈਦਲ ਚੱਲਣ ਵਾਲਿਆਂ ਨੂੰ ਮੁਸ਼ਕਲ ਹੁੰਦੀ ਹੈ।",
    "Flickering streetlamp pole with exposed junction box cover near corner park.",
  ],
  Water: [
    "Main drinking water supply valve leaking heavily since 6 AM, wasting clean water.",
    "सुबह की सप्लाई में गंदा और बदबूदार पानी आ रहा है, पाइपलाइन में लीकेज की आशंका है।",
    "ਪੀਣ ਵਾਲੇ ਪਾਣੀ ਦੀ ਪਾਈਪ ਲੀਕ ਹੋ ਰਹੀ ਹੈ ਅਤੇ ਗਲੀ ਵਿੱਚ ਪਾਣੀ ਖੜ੍ਹਾ ਹੋ ਗਿਆ ਹੈ।",
    "Low water pressure in upper lane households for the past 48 hours.",
  ],
};

const CATEGORIES: ComplaintCategory[] = [
  "Road",
  "Garbage",
  "Drainage",
  "Streetlight",
  "Water",
];

function buildReason(
  category: ComplaintCategory,
  priority: ComplaintPriority,
  overdue: boolean,
  reportCount: number
): string {
  if (overdue) {
    return `${category} issue exceeded target SLA window with active commuter impact.`;
  }
  if (priority === "High") {
    return `High safety risk near busy corridor${reportCount > 1 ? ` corroborated by ${reportCount} citizen reports` : ""}.`;
  }
  if (priority === "Medium") {
    return `Moderate civic disruption in residential sector; scheduled for standard crew dispatch.`;
  }
  return `Localized ${category.toLowerCase()} maintenance issue with low immediate safety hazard.`;
}

function makeHistory(
  status: ComplaintStatus,
  createdAt: Date,
  department: string,
  resolvedAt: Date | null
): StatusHistoryEntry[] {
  const entries: StatusHistoryEntry[] = [
    {
      status: "Submitted",
      timestamp: createdAt.toISOString(),
      actor: "Citizen Portal",
      note: "Complaint submitted with geotagged photo evidence and AI classification.",
    },
  ];
  if (status === "Assigned" || status === "In Progress" || status === "Resolved") {
    entries.push({
      status: "Assigned",
      timestamp: new Date(createdAt.getTime() + 4 * 3600 * 1000).toISOString(),
      actor: "CivicResolve Triage Engine",
      note: `Routed to ${department}.`,
    });
  }
  if (status === "In Progress" || status === "Resolved") {
    entries.push({
      status: "In Progress",
      timestamp: new Date(createdAt.getTime() + 18 * 3600 * 1000).toISOString(),
      actor: "Field Supervisor (Zone B)",
      note: "Inspection crew dispatched to site; repair work underway.",
    });
  }
  if (status === "Resolved" && resolvedAt) {
    entries.push({
      status: "Resolved",
      timestamp: resolvedAt.toISOString(),
      actor: "Junior Engineer",
      note: "Issue rectified and site verified clean with post-repair check.",
    });
  }
  return entries;
}

// Reference timestamp anchored cleanly so dates stay deterministic across SSR/CSR
const BASE_TIME = new Date("2026-11-28T12:00:00.000Z").getTime();

function generate60Complaints(): Complaint[] {
  const items: Complaint[] = [];

  // Duplicate group primaries at indices 0, 1, 2, 3, 4
  // Child duplicates at indices 50, 51, 52, 53, 54
  const duplicatePrimaryIds = [
    "GRV-2026-0001",
    "GRV-2026-0002",
    "GRV-2026-0003",
    "GRV-2026-0004",
    "GRV-2026-0005",
  ];

  // Distribution across 60 items:
  // 0..23  (24 items = 40%): Resolved (GREEN)
  // 24..44 (21 items = 35%): Open & on track (YELLOW) -> Submitted/Assigned/In Progress, Medium/Low, overdue=false
  // 45..59 (15 items = 25%): Critical/Overdue (RED) -> Submitted/Assigned/In Progress, High priority or overdue=true

  // Priya Sharma's 6 complaints: indices 0 (Red/High or Resolved? let's spread hers across states: 0, 5, 24, 29, 45, 48)
  const priyaIndices = new Set([0, 5, 24, 29, 45, 48]);

  for (let i = 0; i < 60; i++) {
    const num = String(i + 1).padStart(4, "0");
    const complaintId = `GRV-2026-${num}`;
    const category = CATEGORIES[i % CATEGORIES.length];
    const loc = LOCALITIES[i % LOCALITIES.length];
    // Deterministic slight coordinate jitter so markers don't stack on identical point
    const jitterLat = ((i * 17) % 13 - 6) * 0.00065;
    const jitterLng = ((i * 23) % 13 - 6) * 0.00075;

    let status: ComplaintStatus;
    let priority: ComplaintPriority;
    let overdue = false;

    if (i < 24) {
      status = "Resolved";
      priority = i % 3 === 0 ? "High" : i % 2 === 0 ? "Medium" : "Low";
      overdue = false;
    } else if (i < 45) {
      const openStates: ComplaintStatus[] = ["Submitted", "Assigned", "In Progress"];
      status = openStates[(i - 24) % 3];
      priority = i % 3 === 0 ? "Low" : "Medium";
      overdue = false;
    } else {
      const redStates: ComplaintStatus[] = ["Submitted", "Assigned", "In Progress"];
      status = redStates[(i - 45) % 3];
      if (i % 2 === 0) {
        priority = "High";
        overdue = i >= 54;
      } else {
        priority = "Medium";
        overdue = true;
      }
    }

    const isPrimaryDup = i < 5;
    const isChildDup = i >= 50 && i <= 54;
    const duplicateOf = isChildDup ? duplicatePrimaryIds[i - 50] : null;
    const reportCount = isPrimaryDup ? (i % 2 === 0 ? 3 : 2) : 1;

    // Make index 0 Priya's resolved or active? If index 0 is primary duplicate & resolved or active:
    // Actually keep index 0..23 Resolved (so 24 green, 21 yellow, 15 red is exact!).
    const daysAgo = i < 24 ? 6 + (i % 12) : i < 45 ? 1 + (i % 3) : 3 + (i % 5);
    const createdAt = new Date(BASE_TIME - daysAgo * 24 * 3600 * 1000 - (i % 8) * 3600 * 1000);
    const slaHours = priority === "High" ? 24 : priority === "Medium" ? 72 : 120;
    const slaDueAt = overdue
      ? new Date(BASE_TIME - (6 + (i % 18)) * 3600 * 1000)
      : new Date(createdAt.getTime() + slaHours * 3600 * 1000);

    const resolvedAt =
      status === "Resolved"
        ? new Date(createdAt.getTime() + (18 + (i % 30)) * 3600 * 1000)
        : null;

    const severity =
      priority === "High" ? 8 + (i % 3) : priority === "Medium" ? 5 + (i % 3) : 2 + (i % 3);

    const breakdown: PriorityBreakdown = {
      severity: priority === "High" ? 34 : priority === "Medium" ? 22 : 12,
      safetyImpact: priority === "High" ? 22 : priority === "Medium" ? 15 : 8,
      slaUrgency: overdue ? 19 : priority === "High" ? 16 : 9,
      communityReports: Math.min(15, reportCount * 5),
    };
    const priorityScore = Math.min(
      98,
      breakdown.severity +
        breakdown.safetyImpact +
        breakdown.slaUrgency +
        breakdown.communityReports
    );

    const textPool = TEXT_SAMPLES[category];
    const text = textPool[i % textPool.length];
    const department = DEPARTMENT_BY_CATEGORY[category];

    items.push({
      id: `cmp-${num}`,
      complaint_id: complaintId,
      text,
      image_url: CATEGORY_IMAGES[category],
      image_public_id: `grievances/mock-${category.toLowerCase()}-${num}`,
      lat: Number((loc.lat + jitterLat).toFixed(5)),
      lng: Number((loc.lng + jitterLng).toFixed(5)),
      area: loc.area,
      category,
      severity,
      priority,
      priority_score: priorityScore,
      priority_reason: buildReason(category, priority, overdue, reportCount),
      priority_breakdown: breakdown,
      department,
      status,
      sla_due_at: slaDueAt.toISOString(),
      overdue,
      duplicate_of: duplicateOf,
      report_count: reportCount,
      created_by: priyaIndices.has(i) ? "usr-citizen-01" : `usr-citizen-${String((i % 14) + 2).padStart(2, "0")}`,
      created_at: createdAt.toISOString(),
      resolved_at: resolvedAt ? resolvedAt.toISOString() : null,
      officer_note:
        status === "Resolved"
          ? "Site verified and closed with photo confirmation."
          : status === "In Progress"
          ? "Materials allocated; crew scheduled for completion today."
          : undefined,
      status_history: makeHistory(status, createdAt, department, resolvedAt),
    });
  }

  return items;
}

export const INITIAL_MOCK_COMPLAINTS: Complaint[] = generate60Complaints();
