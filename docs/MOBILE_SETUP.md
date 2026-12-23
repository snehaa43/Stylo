# Stylo Mobile App (React Native / Expo) — Manual Setup Guide

Stylo is now configured as an **npm workspaces monorepo** where the existing Next.js website and backend stay completely untouched at the repository root while sharing the same Supabase database, Supabase Storage, and Next.js `/api/*` backend with the new React Native mobile app.

## Monorepo Layout

```text
Stylo/
├── src/                    # Existing Next.js website + /api/* backend (untouched)
├── supabase/               # Existing SQL migrations & RLS policies (untouched)
├── packages/
│   └── shared/             # @stylo/shared — shared types, tokens, Style DNA catalog, SSR auth bridge
└── apps/
    └── mobile/             # @stylo/mobile — React Native + Expo Router mobile app (iOS & Android)
```

---

## Step 1: Install Monorepo Dependencies (if pulling fresh)

From the repository root (`/Users/snehakumari/Desktop/Stylo`):

```bash
npm install
```

---

## Step 2: Configure Mobile Environment Variables

1. Copy the template file:
   ```bash
   cp apps/mobile/.env.example apps/mobile/.env
   ```
2. Open `apps/mobile/.env` and fill in the **same** public Supabase values from your root `.env.local`, plus your Next.js backend URL:

| Variable | Where to get it | Example |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Copy `NEXT_PUBLIC_SUPABASE_URL` from root `.env.local` | `https://yourproject.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Copy `NEXT_PUBLIC_SUPABASE_ANON_KEY` from root `.env.local` | `eyJhbGci...` |
| `EXPO_PUBLIC_API_BASE_URL` | URL of your running Stylo Next.js server (no trailing `/`) | See table below |

### What to set for `EXPO_PUBLIC_API_BASE_URL`

| Where you run the mobile app | Value for `EXPO_PUBLIC_API_BASE_URL` |
|---|---|
| **Production / Deployed Vercel backend** (easiest — works on any phone anywhere) | `https://your-stylo-app.vercel.app` |
| **Physical iPhone / Android with Expo Go on same Wi-Fi** | `http://<YOUR_MAC_LAN_IP>:3000` (find IP with `ipconfig getifaddr en0`, e.g. `http://192.168.1.24:3000`) |
| **iOS Simulator on the same Mac** | `http://localhost:3000` |
| **Android Emulator on the same Mac** | `http://10.0.2.2:3000` |

> **Security note:** Never put `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, or `WEATHER_API_KEY` into `apps/mobile/.env`. Those keys stay strictly server-side on your Next.js backend (`.env.local` / Vercel).

---

## Step 3: Add Mobile Redirect URL in Supabase Auth (for Password Reset / Deep Links)

1. Open your **Supabase Dashboard → Authentication → URL Configuration**.
2. Under **Redirect URLs**, keep your existing web URLs (`http://localhost:3000/**`, `https://your-app.vercel.app/**`) and add:
   - `stylo://**`
3. Click **Save**.

---

## Step 4: Run Website and Mobile App Together

Open **two terminals** at `/Users/snehakumari/Desktop/Stylo`:

### Terminal 1 — Start the Website & Backend API
```bash
npm run dev:web
```
*(Skip this terminal if `EXPO_PUBLIC_API_BASE_URL` points to your deployed Vercel URL.)*

### Terminal 2 — Start the React Native Mobile App (Expo)
```bash
npm run dev:mobile
```

Then choose how to open the app:
- **Physical iPhone / Android:** Install **Expo Go** from the App Store / Google Play and scan the QR code shown in Terminal 2.
- **iOS Simulator (requires Xcode on Mac):** Press `i` in Terminal 2 (or run `npm run dev:ios`).
- **Android Emulator (requires Android Studio):** Press `a` in Terminal 2 (or run `npm run dev:android`).

---

## Step 5: Verify Both Apps Share the Same Account & Data

1. Sign in on the mobile app with your existing Stylo email and password.
2. Check **Home**, **Wardrobe**, **AI Stylist**, **Discover / Style DNA**, **Stylo Chat**, **Smart Buy**, and **Profile**.
3. Upload a garment on mobile → refresh `/wardrobe` on the website and confirm the same item appears immediately.

---

## Step 6: Building Installable iOS / Android Binaries (Optional — EAS Build)

When ready to distribute via TestFlight / Play Store:

1. Create a free Expo account at https://expo.dev and install EAS CLI:
   ```bash
   cd apps/mobile
   npx eas-cli login
   npx eas-cli build:configure
   ```
2. Set `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, and `EXPO_PUBLIC_API_BASE_URL` (pointing to your production Vercel URL) in `eas.json` or via `npx eas-cli secret:create`.
3. Run:
   - Android APK / AAB: `npx eas-cli build --platform android`
   - iOS IPA: `npx eas-cli build --platform ios`

---

## Troubleshooting

- **"Network request failed" on a physical phone:** `localhost` on a phone refers to the phone itself, not your Mac. Set `EXPO_PUBLIC_API_BASE_URL` to your Mac's LAN IP (`http://192.168.x.x:3000`) or your deployed Vercel URL, then restart Expo with `npx expo start -c`.
- **Changes to `apps/mobile/.env` not picked up:** Restart Metro with cache cleared:
  ```bash
  npm --workspace=@stylo/mobile run start -- --clear
  ```
- **Camera or Location prompts don't appear:** Check iOS/Android app permissions for Expo Go in device Settings.
- **Vercel Web Deployment:** No changes needed — Vercel continues building the Next.js app from the repository root automatically.
