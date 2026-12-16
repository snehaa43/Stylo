# Stylo

**Your wardrobe. Your lifestyle. Your personal stylist.**

Stylo is an AI-powered personal fashion companion built across **Phases 1–8** of the Stylo PRD (v1.0, December 2026) as a mobile-first responsive web application:

- **Stack:** Next.js 15 (App Router) + React 19 + TypeScript (strict) + Tailwind CSS v4 + shadcn/ui + Lucide React + Framer Motion + Zod + React Hook Form + `@supabase/ssr` / `@supabase/supabase-js` + `@google/genai` + Vitest + Playwright.
- **Complete Feature Coverage:** Authentication (email/password, Google OAuth, password recovery), 6-step Onboarding & editable Style DNA (with first-class Indian ethnic & Indo-western support), AI-assisted Digital Wardrobe with private Supabase Storage & signed URLs, Deterministic + Gemini AI Outfit Recommendations, Weather-aware context, Outfit Rescue, Outfit Reality Check, Smart Buy, Wardrobe Insights & Gap Analysis, Outfit Calendar & Wear History, Style Evolution, AI Stylo Chat Assistant, and end-to-end Account & Data Deletion.
- **Swappable Mock Mode:** Set `NEXT_PUBLIC_USE_MOCKS=true` to click through every screen with clearly labelled sample data before connecting cloud services; defaults to `false` (real Next.js Route Handlers + Supabase + Gemini + Weather).

---

## Documentation

- **Step-by-step cloud setup, env vars, migrations, OAuth, Vercel deploy & troubleshooting:** [`docs/MANUAL_SETUP.md`](docs/MANUAL_SETUP.md)
- **Architectural & PRD judgement calls:** [`docs/DECISIONS.md`](docs/DECISIONS.md)
- **Phase 8 Virtual Try-On & native mobile expansion evaluation:** [`docs/VIRTUAL_TRYON_EVALUATION.md`](docs/VIRTUAL_TRYON_EVALUATION.md)

---

## Quick Start

```bash
npm install
cp .env.example .env.local
```

### Option 1: Preview immediately on local mock data (no cloud keys needed)

Set `NEXT_PUBLIC_USE_MOCKS=true` in `.env.local` and run:

```bash
npm run dev
```

Visit [http://localhost:3000/login](http://localhost:3000/login) and click **Continue with Demo Account** (local demo login is enabled in `npm run dev` and strictly disabled in production).

### Option 2: Connect real Supabase, Gemini, and Weather services

Follow [`docs/MANUAL_SETUP.md`](docs/MANUAL_SETUP.md) step by step, keep `NEXT_PUBLIC_USE_MOCKS=false`, and run `npm run dev`.

---

## Scripts

```bash
npm run dev          # Local development server
npm run typecheck    # Strict TypeScript check
npm run lint         # ESLint
npm run build        # Production Next.js build
npm run test         # Vitest unit, mocked-Gemini, acceptance & security tests
npm run test:e2e     # Playwright end-to-end tests
```


