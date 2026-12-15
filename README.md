# Stylo

**Your wardrobe. Your lifestyle. Your personal stylist.**

Stylo is an AI-powered personal fashion companion built incrementally as a responsive web application. This repository currently implements **Phase 1 — Project Foundation**:

- Next.js (App Router) + React + TypeScript (strict) + Tailwind CSS + shadcn/ui + Lucide React + Zod + React Hook Form
- Supabase Auth (email/password signup & login, Google OAuth, password recovery, logout) with cookie-based SSR sessions (`@supabase/ssr`)
- Server-enforced route protection (middleware + server-side `getUser()` layout guards)
- PostgreSQL `profiles` table migration with signup trigger, `updated_at` trigger, and Row Level Security (RLS)
- Public pages (`/`, `/about`, `/features`, `/privacy`, `/terms`), auth routes (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback`), and protected dashboard shell (`/dashboard`, `/profile`, `/settings`)
- Vitest (unit/integration + optional live RLS isolation tests) and Playwright (end-to-end tests)

> Later phases (Style DNA onboarding, Digital Wardrobe, Supabase Storage, Gemini AI, weather, Smart Buy, Calendar, Chat) are intentionally out of scope in Phase 1. See [`docs/DECISIONS.md`](docs/DECISIONS.md) for all Phase 1 design decisions.

---

## Prerequisites

- **Node.js** 20+ (tested on Node 22/26) and **npm** 10+
- A **Supabase** account (create separate **dev** and **production** projects per PRD §9.2 & §14)
- Optional: **Supabase CLI** (`supabase`) if running migrations from the CLI or using local Supabase
- Optional: **Vercel** account and **GitHub** repository for preview & production deployments

---

## 1. Local Setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local` using values from your **development** Supabase project:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-dev-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-dev-anon-key>

# Server-side only — unused in Phase 1 runtime code:
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
WEATHER_API_KEY=
```

> **Security rule (PRD §12.1):** Never commit `.env.local`, and never expose `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, or `WEATHER_API_KEY` via `NEXT_PUBLIC_*` variables or client-side code.

---

## 2. Create and Configure Your Supabase Project

1. Go to [Supabase](https://supabase.com/dashboard) and create a **development** project (e.g. `stylo-dev`). Create a separate **production** project (`stylo-prod`) when ready to deploy to production.
2. Copy **Project URL** and **anon public key** from **Project Settings → API** into `.env.local`.

### Run Database Migrations

Apply [`supabase/migrations/20261215000001_create_profiles.sql`](supabase/migrations/20261215000001_create_profiles.sql) using either method:

**Option A — Supabase CLI (recommended):**
```bash
supabase link --project-ref <your-dev-project-ref>
supabase db push
```

**Option B — Supabase Dashboard SQL Editor:**
1. Open **SQL Editor** in your Supabase project.
2. Paste the contents of `supabase/migrations/20261215000001_create_profiles.sql` and run it.
3. Verify under **Table Editor → `profiles`** that RLS is **Enabled** and policies exist for `SELECT`, `INSERT`, and `UPDATE`.

### Configure Supabase Auth & Google OAuth

1. In Supabase Dashboard, go to **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` (for dev) or your production domain (for prod).
   - **Redirect URLs**: Add all environments where users sign in:
     - `http://localhost:3000/auth/callback`
     - `https://*.vercel.app/auth/callback` (for Vercel preview deployments, or exact preview URLs)
     - `https://<your-production-domain>/auth/callback`
2. In **Authentication → Providers → Email**:
   - Ensure Email provider is enabled.
   - Optionally toggle **Confirm email** depending on your dev workflow (the signup UI handles both immediate session and email confirmation flows).
3. In **Authentication → Providers → Google**:
   - Enable **Google**.
   - In Google Cloud Console (**APIs & Services → Credentials**), create an OAuth 2.0 Web Client ID.
   - Add Supabase's callback URL as an Authorized Redirect URI in Google Cloud Console:
     `https://<your-project-ref>.supabase.co/auth/v1/callback`
   - Paste the Google **Client ID** and **Client Secret** into Supabase's Google provider settings and save.

---

## 3. Running the App

```bash
# Start development server
npm run dev

# Type-check & lint
npm run typecheck
npm run lint

# Production build & local preview
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000).

### Local MVP Demo Login (No Supabase Required)

When running locally with `npm run dev`, `/login` and `/signup` display a **Continue with Demo Account** button so you can immediately preview `/dashboard`, `/profile`, and `/settings` without setting up Supabase first:

- Stores a temporary HTTP-only demo session cookie (`stylo_demo_session`) and local demo profile cookie (`stylo_demo_profile`) — changes are local preview only and not saved to PostgreSQL.
- **Strictly disabled in production builds** (`NODE_ENV=production` / `VERCEL_ENV=production`). To turn it off locally during development, set `ENABLE_DEMO_LOGIN=false` in `.env.local`.

---

## 4. Running Tests

### Unit & Integration Tests (Vitest)

```bash
npm run test
```

Runs validation, auth actions, OAuth callback, middleware route-guard, profile action, and SQL migration/RLS policy tests.

#### Live Supabase RLS Cross-User Isolation Tests (Optional)

To execute `tests/integration/supabase-rls.live.test.ts` against a **dedicated dev/test Supabase project** (never production!):

```bash
SUPABASE_TEST_URL=https://<your-dev-project>.supabase.co \
SUPABASE_TEST_ANON_KEY=<your-dev-anon-key> \
SUPABASE_TEST_SERVICE_ROLE_KEY=<your-dev-service-role-key> \
npm run test
```

This creates two temporary test users (User A and User B), verifies trigger-based profile creation, profile update persistence, and confirms via RLS that User A cannot read or modify User B's profile, then deletes both users.

### End-to-End Tests (Playwright)

First-time setup (downloads Chromium):
```bash
npx playwright install chromium
```

Build and run E2E tests:
```bash
npm run build
npm run test:e2e
```

To also run the live authenticated E2E flow (`tests/e2e/auth-and-profile.live.spec.ts`) against your dev/test Supabase project:

```bash
E2E_TEST_EMAIL=<test-user@example.com> \
E2E_TEST_PASSWORD=<test-password> \
npm run test:e2e
```

---

## 5. Deploying to Vercel (PRD §14)

1. Push this repository to **GitHub**.
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**).
3. Configure **Environment Variables** separately by environment:
   - **Preview** (and Development):
     - `NEXT_PUBLIC_SUPABASE_URL` → your **dev/staging** Supabase project URL
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → your **dev/staging** Supabase anon key
   - **Production**:
     - `NEXT_PUBLIC_SUPABASE_URL` → your **production** Supabase project URL
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → your **production** Supabase anon key
   - Keep `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, and `WEATHER_API_KEY` unset until needed in later phases, and never prefix them with `NEXT_PUBLIC_`.
4. Ensure migrations in `supabase/migrations/` have been applied to both dev and production Supabase projects and RLS policies are verified.
5. Add your Vercel preview and production `/auth/callback` URLs to Supabase **Authentication → URL Configuration → Redirect URLs**.
6. Deploy a preview build, test signup, email/Google login, password reset, protected routes, profile edits, and logout, then promote to production.
