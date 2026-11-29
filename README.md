# CivicResolve AI (Tech4Society 2026 · DG-01)

An enterprise-grade, AI-assisted citizen grievance platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lenis**, **Leaflet + MarkerCluster**, **Recharts**, and **Cloudinary**.

Designed with a calm, high-contrast neutral palette (`#FFFFFF`, `#F7F8FA`, `#111827`, `#14325C` deep navy) and strict semantic status indicators (`#16A34A` Resolved, `#F5B301` Open/On-track, `#DC2626` High Priority/Overdue). Runs **100% in Mock Mode** out of the box with zero API keys, and switches cleanly to real backend, Firebase Phone Auth, and Cloudinary via environment variables.

## Quick Start (Mock Mode)

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Demo Credentials (Mock Mode)

Any valid 10-digit Indian mobile number works in mock mode with OTP **`123456`**. Pre-seeded demo accounts:

| Role | Mobile Number | OTP | Name | Access |
| --- | --- | --- | --- | --- |
| Citizen | `+91 9876543210` | `123456` | Priya Sharma | Citizen Portal (6 pre-seeded complaints, 5 login events) |
| Officer | `+91 9876543211` | `123456` | Rajesh Kumar | Citizen Portal + Officer Dashboard, All Complaints, Analytics |
| Admin | `+91 9876543212` | `123456` | Simranjit Kaur | Citizen Portal + Full Administration Console |

## Environment Variables

Copy `.env.example` to `.env.local` (already pre-configured for Mock Mode):

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `""` | Base URL of your backend API when `NEXT_PUBLIC_USE_MOCK=false`. |
| `NEXT_PUBLIC_USE_MOCK` | `true` | `true` uses `src/lib/mockData.ts` + `localStorage` persistence; `false` calls real API endpoints. |
| `NEXT_PUBLIC_AUTH_MODE` | `mock` | `mock` accepts OTP `123456`; `firebase` enables Firebase Phone Authentication with invisible reCAPTCHA. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | `""` | Cloudinary cloud name for direct browser uploads (`grievances/` folder). Falls back to local object URLs when empty. |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | `""` | Unsigned Cloudinary upload preset. Never expose Cloudinary API secrets in frontend env vars. |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `""` | Firebase Web API key (only required when `NEXT_PUBLIC_AUTH_MODE=firebase`). |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `""` | Firebase Auth domain. |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `""` | Firebase Project ID. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `""` | Firebase App ID. |

## Key Routes

- `/` — Smart splash redirect (`/welcome` -> `/login` -> `/home`)
- `/welcome` — 3-slide animated onboarding carousel (swipe & keyboard arrow support)
- `/login` — Phone number + 6-box OTP authentication (plus first-time profile step)
- `/home` — Lenis smooth-scroll enterprise story page with sticky workflow steps, count-up stats, horizontal category scroller, explainable priority dial, duplicate merge scroll SVG, live city map teaser, and staggered activity cards
- `/report` — Citizen grievance submission with Web Speech API dictation, client-compressed Cloudinary upload, draggable Leaflet pin + Nominatim reverse geocoding, and AI triage result card
- `/map` — Citywide interactive Leaflet map with urgency-ranked marker clusters, heatmap toggle, locate-me, filters, and synchronized side list / mobile bottom sheet
- `/my-complaints` — Citizen's submitted grievances with card/table views and compact timelines
- `/track` & `/track/[id]` — Reference ID lookup, photo evidence, mini map, SLA target, and full vertical audit timeline
- `/profile` — User details, submission stats, inline edit, language switcher (English / Hindi / Punjabi), and 10-entry login activity log
- `/dashboard`, `/dashboard/complaints`, `/dashboard/analytics`, `/dashboard/[id]` — Role-protected Officer/Admin command center with Recharts visualizations, AI priority breakdown, duplicate review, status transitions, and department reassignment
