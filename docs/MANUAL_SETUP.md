# Stylo Manual Setup & Deployment Guide

Follow these steps **in order**. None of the external cloud projects, OAuth clients, API keys, or Vercel deployments were created from the build environment — every value below uses placeholders until you fill in your own.

---

## Environment Variables Reference

| Variable | Visibility | Used Where | Required In |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Browser, Server Components, Middleware, API routes | Dev, Preview, Production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (safe with RLS enabled) | Browser, Server Components, Middleware, API routes | Dev, Preview, Production |
| `NEXT_PUBLIC_USE_MOCKS` | Public (`true` / `false`) | Frontend service factory (`src/lib/config/flags.ts`) | Optional (`false` by default; `true` only for mock preview) |
| `SUPABASE_SERVICE_ROLE_KEY` | **SECRET (server-only)** | `DELETE /api/account` (`src/lib/supabase/admin.ts`) | Dev, Preview, Production (for account deletion) |
| `GEMINI_API_KEY` | **SECRET (server-only)** | `src/lib/gemini/service.ts` | Dev, Preview, Production |
| `GEMINI_MODEL` | Server config | `src/lib/gemini/service.ts` | Dev, Preview, Production (verify current model name in Step 6) |
| `WEATHER_API_KEY` | **SECRET (server-only)** | `src/lib/weather/provider.ts` (`/api/weather`) | Optional (recommended for Phase 5 weather styling) |
| `ENABLE_DEMO_LOGIN` | Server config | `src/lib/auth/demo-session.ts` | Dev only (`false` or unset in Production; hard-disabled when `VERCEL_ENV=production`) |
| `SUPABASE_TEST_URL` / `SUPABASE_TEST_ANON_KEY` / `SUPABASE_TEST_SERVICE_ROLE_KEY` | **SECRET (CI/local test only)** | `tests/integration/supabase-rls.live.test.ts` | Optional (dedicated dev/test project only — **never** production) |

> **Security rule (PRD §12.1):** Never prefix `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, or `WEATHER_API_KEY` with `NEXT_PUBLIC_`, and never commit `.env.local`.

---

## Step 1: Create Separate Supabase Dev and Production Projects

- **Where:** [Supabase Dashboard](https://supabase.com/dashboard) → **New project**
- **What to do:**
  1. Create a **development** project named `stylo-dev` (choose a region close to your users, e.g., Mumbai `ap-south-1` for India).
  2. Create a separate **production** project named `stylo-prod` (do not share one database across dev and prod).
- **Values to produce:** For each project, open **Project Settings → API** and record:
  - Project URL (`https://<project-ref>.supabase.co`)
  - `anon` `public` key
  - `service_role` `secret` key (store securely in a password manager)
- **How to verify:** Both projects show status **Active / Healthy** in the Supabase Dashboard.

---

## Step 2: Create `.env.local` from `.env.example`

- **Where:** Local terminal in `/Users/snehakumari/Desktop/Stylo`
- **What to do:**
  ```bash
  cp .env.example .env.local
  ```
  Edit `.env.local` using your **`stylo-dev`** values (leave `GEMINI_API_KEY` and `WEATHER_API_KEY` blank until Steps 6 and 7):
  ```env
  NEXT_PUBLIC_SUPABASE_URL=https://<your-dev-project-ref>.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-dev-anon-key>
  NEXT_PUBLIC_USE_MOCKS=false

  # Server-side secrets (never expose to browser)
  SUPABASE_SERVICE_ROLE_KEY=<your-dev-service-role-key>
  GEMINI_API_KEY=<paste-in-step-6>
  GEMINI_MODEL=gemini-2.5-flash
  WEATHER_API_KEY=<paste-in-step-7>
  ```
- **How to verify:** Run `git status` and confirm `.env.local` is **not** listed (it is ignored by `.gitignore`).

---

## Step 3: Run Database Migrations and Verify RLS

- **Where:** Local terminal (via Supabase CLI) **or** Supabase Dashboard → **SQL Editor** (do this on `stylo-dev` first, then `stylo-prod` before launch)
- **What to do (Option A — Supabase CLI, recommended):**
  ```bash
  supabase login
  supabase link --project-ref <your-dev-project-ref>
  supabase db push
  ```
- **What to do (Option B — SQL Editor):**
  Run these three files **in exact order** in **SQL Editor → New query**:
  1. `supabase/migrations/20261215000001_create_profiles.sql`
  2. `supabase/migrations/20261215000002_create_core_tables.sql`
  3. `supabase/migrations/20261215000003_create_storage_buckets.sql`
- **How to verify:**
  Run this query in Supabase **SQL Editor**:
  ```sql
  SELECT tablename, rowsecurity
  FROM pg_tables
  WHERE schemaname = 'public'
  ORDER BY tablename;
  ```
  Confirm **all 12 tables** exist and have `rowsecurity = true`:
  `chat_messages`, `chat_sessions`, `outfit_calendar`, `outfit_feedback`, `outfit_history`, `outfit_items`, `outfits`, `profiles`, `shopping_items`, `style_preferences`, `style_profiles`, `wardrobe_items`.

---

## Step 4: Verify Private Storage Bucket and Storage Policies

- **Where:** Supabase Dashboard → **Storage**
- **What to do:**
  `20261215000003_create_storage_buckets.sql` (applied in Step 3) automatically creates the private `stylo-media` bucket (`5 MB` limit; JPEG/PNG/WebP only) and applies per-user `{auth.uid()}/...` RLS policies on `storage.objects`.
  - If your Supabase project requires creating the bucket via UI first: go to **Storage → New bucket**, name it `stylo-media`, leave **Public bucket** **OFF**, set max file size to `5 MB`, allowed MIME types `image/jpeg, image/png, image/webp`, then re-run the `CREATE POLICY` statements from `20261215000003_create_storage_buckets.sql`.
- **How to verify:** In **Storage → Policies**, confirm `stylo-media` shows 4 policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) restricted to `(storage.foldername(name))[1] = (SELECT auth.uid())::text`.

---

## Step 5: Configure Supabase Auth, Redirect URLs & Google OAuth

- **Where:** Supabase Dashboard → **Authentication** and [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
- **What to do:**
  1. In Supabase **Authentication → URL Configuration**:
     - **Site URL**: `http://localhost:3000` (for `stylo-dev`) or `https://<your-prod-domain>` (for `stylo-prod`).
     - **Redirect URLs** — add all that apply:
       - `http://localhost:3000/auth/callback`
       - `http://localhost:3000/reset-password`
       - `https://*.vercel.app/auth/callback`
       - `https://<your-prod-domain>/auth/callback`
       - `https://<your-prod-domain>/reset-password`
  2. In Supabase **Authentication → Email Templates**:
     - Confirm **Reset Password** template links to `{{ .ConfirmationURL }}` (the app passes `redirectTo: ${origin}/auth/callback?next=/reset-password`).
  3. In **Google Cloud Console → APIs & Services → Credentials**:
     - Configure **OAuth consent screen** (External, add your test emails while in testing).
     - Click **Create Credentials → OAuth client ID → Web application**.
     - Add **Authorized redirect URI**:
       `https://<your-project-ref>.supabase.co/auth/v1/callback`
     - Copy **Client ID** and **Client Secret**.
  4. In Supabase **Authentication → Providers → Google**:
     - Toggle **Google** ON, paste the Client ID and Client Secret, and click **Save**.
- **How to verify:** Run `npm run dev`, visit `http://localhost:3000/login`, and test both Email/Password signup and **Sign in with Google** (confirm redirect lands on `/dashboard`).

---

## Step 6: Configure Google Gemini API Key & Verify Model Name

- **Where:** [Google AI Studio](https://aistudio.google.com/apikey) and [Official Gemini Models Documentation](https://ai.google.dev/gemini-api/docs/models)
- **What to do:**
  1. Create an API key in Google AI Studio.
  2. Check the official Gemini models page to confirm the current recommended multimodal structured-output model ID (the codebase uses `GEMINI_MODEL=gemini-2.5-flash` as a documented placeholder — update `GEMINI_MODEL` if Google has deprecated or superseded it).
  3. Set budget/rate quotas in Google Cloud / AI Studio to protect against unexpected spend (PRD §10.5).
  4. Put both `GEMINI_API_KEY` and `GEMINI_MODEL` into `.env.local` (never prefix with `NEXT_PUBLIC_`).
- **How to verify:** Sign into the local app, go to `/wardrobe/add`, upload a JPG/PNG/WebP photo, and click **Analyze attributes**. Confirm detected fields populate without `isFallback` / "unavailable" notice.

---

## Step 7: Configure Weather Provider (OpenWeatherMap Default)

- **Where:** [OpenWeatherMap API Keys](https://home.openweathermap.org/api_keys) (or swap provider in `src/lib/weather/provider.ts`)
- **What to do:**
  1. Create a free OpenWeatherMap account and generate an API key.
  2. Add `WEATHER_API_KEY=<your-key>` to `.env.local` (server-side only).
- **How to verify:** On `/dashboard`, enter a city (e.g., `Bengaluru`) in the Weather summary box and click **Check**. Confirm real temperature, condition, and source `OpenWeatherMap` appear. (Note: new OpenWeatherMap keys can take 10–30 minutes to activate.)

---

## Step 8: Push to GitHub & Deploy on Vercel

- **Where:** GitHub (`https://github.com/snehaa43/Stylo.git`) and [Vercel Dashboard](https://vercel.com/new)
- **What to do:**
  1. Push your local commits:
     ```bash
     cd /Users/snehakumari/Desktop/Stylo
     git push -u origin main
     ```
  2. In **Vercel → Add New Project**, import `snehaa43/Stylo` (Framework Preset: **Next.js**).
  3. In **Vercel → Project Settings → Environment Variables**, configure **Preview** and **Production** separately:
     - **Preview** (points to `stylo-dev`):
       - `NEXT_PUBLIC_SUPABASE_URL` (dev)
       - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (dev)
       - `NEXT_PUBLIC_USE_MOCKS=false`
       - `SUPABASE_SERVICE_ROLE_KEY` (dev, secret)
       - `GEMINI_API_KEY` (secret)
       - `GEMINI_MODEL` (verified model ID)
       - `WEATHER_API_KEY` (secret)
     - **Production** (points to `stylo-prod` after migrations & Auth setup are applied to `stylo-prod`):
       - Same keys pointing to `stylo-prod`! Never set `ENABLE_DEMO_LOGIN=true` in Production (it is also hard-blocked in code whenever `VERCEL_ENV=production`).
  4. Deploy a **Preview** branch first, verify all flows, then promote to **Production**.
- **How to verify:** Visit your preview URL, confirm landing page loads over HTTPS, and `/dashboard` redirects signed-out visitors to `/login`.

---

## Step 9: Run Automated Tests & Manual End-to-End Verification

- **Automated suites:**
  ```bash
  cd /Users/snehakumari/Desktop/Stylo
  npm run typecheck
  npm run lint
  npm run test
  npm run build
  npm run test:e2e
  ```
- **Live Supabase RLS cross-user isolation test** (use **`stylo-dev` only**, never production):
  ```bash
  SUPABASE_TEST_URL=https://<your-dev-ref>.supabase.co \
  SUPABASE_TEST_ANON_KEY=<your-dev-anon-key> \
  SUPABASE_TEST_SERVICE_ROLE_KEY=<your-dev-service-role-key> \
  npm run test
  ```
- **Manual verification checklist on Preview/Dev:**
  1. Sign up with email/password (and test Google OAuth) → confirm `/dashboard` opens.
  2. Complete `/onboarding` → confirm Style DNA saves on `/style-dna`.
  3. Go to `/wardrobe/add`, upload 5 clothing photos, edit attributes, save → confirm photos render via signed URLs.
  4. Go to `/stylist`, request a `college` outfit → confirm only owned available items appear with explanations and original photos → click **Save outfit** and **Like**.
  5. Test `/outfit-rescue`, `/outfit-check`, `/smart-buy`, `/calendar` (mark one plan **Worn** → confirm it appears in `/history` and updates `/wardrobe-insights`), and `/chat`.
  6. Test `/settings` → type `DELETE` to delete a throwaway test account → confirm redirect to `/login`, row removal in Supabase Table Editor, and image removal in `stylo-media`.

---

## Step 10: Post-Launch Monitoring & Observability

- **Application logs & errors:** Vercel Dashboard → **Project → Logs** (Runtime Logs). Gemini telemetry logs structured JSON (`{ service: "stylo-gemini", operation, model, latencyMs, status, tokenUsage, errorCode }`) without private image content or secrets.
- **Database & Auth health:** Supabase Dashboard → **Reports** & **Logs** (API, Auth, Postgres, Storage).
- **AI usage & billing alerts:** Google AI Studio / Google Cloud Console → **APIs & Services → Quotas & Billing Budgets**.

---

## Troubleshooting

| Symptom | Likely Cause | Fix |
|---|---|---|
| Google login redirects back to `/login?error=oauth_error` or `redirect_uri_mismatch` | Callback URL not whitelisted in Google Cloud or Supabase | Add `https://<project-ref>.supabase.co/auth/v1/callback` in Google Cloud Console and `https://<your-domain>/auth/callback` in Supabase **Auth → URL Configuration**. |
| Supabase query returns empty array (`[]`) or `0 rows` unexpectedly | RLS is active and user is unauthenticated, or `user_id` doesn't match `auth.uid()` | Verify user is signed in (`supabase.auth.getUser()`), confirm all 3 migrations were applied, and verify `profiles` row exists for the user. |
| AI features always show fallback / "temporarily unavailable" | Missing `GEMINI_API_KEY`, invalid/deprecated `GEMINI_MODEL`, or quota exceeded | Check Vercel Runtime Logs for `errorCode`, verify `GEMINI_MODEL` against official Gemini docs, and check AI Studio quotas. |
| Uploaded wardrobe images show broken/placeholder after upload | `stylo-media` bucket missing or storage RLS policy missing | Re-run `supabase/migrations/20261215000003_create_storage_buckets.sql` and verify the bucket is named `stylo-media` with `SELECT`/`INSERT` policies for `{auth.uid()}/`. |
| `DELETE /api/account` returns HTTP 503 | `SUPABASE_SERVICE_ROLE_KEY` not set on server | Add `SUPABASE_SERVICE_ROLE_KEY` (non-`NEXT_PUBLIC_`) to `.env.local` / Vercel env vars. |
| Weather card shows "Forecast unavailable" | `WEATHER_API_KEY` missing or newly generated key still activating | Add `WEATHER_API_KEY` and wait ~15 minutes for new OpenWeatherMap keys, or use manual weather override in `/stylist`. |
