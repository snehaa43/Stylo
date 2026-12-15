# Phase 8 Evaluation: Virtual Try-On & Native Mobile Expansion

## 1. Virtual Try-On Evaluation (PRD §8 Phase 8 & §16.4)

Per PRD Phase 8 ("Evaluate virtual try-on as a separate capability"), virtual try-on is **not integrated** in Release 1. Below is an engineering, product, and safety evaluation to guide a go/no-go decision after MVP validation.

### Product Value vs. Risks
- **Potential value:** Helps users preview unfamiliar silhouettes (e.g., Indo-western layering, saree drapes, or Smart Buy items) before committing to an outfit or purchase.
- **Key risks:**
  1. **Body-image & trust risk:** Inaccurate body warping, distorted skin tones, or garment hallucination conflicts directly with Stylo's respectful, honest visual principles (PRD §7.7).
  2. **Complex garment fidelity:** Indian ethnic garments (saree pleats/pallu, dupatta drapes, embroidered lehengas) are significantly harder for current diffusion/image-editing models than western t-shirts and jeans.
  3. **Privacy & consent:** Requires full-body user photographs — a much higher privacy sensitivity tier than flat-lay clothing photos, demanding explicit opt-in consent, short retention windows, and dedicated deletion controls.
  4. **Unit economics & latency:** Image-generation / try-on APIs cost substantially more per call and take 5–20 seconds compared to text/JSON outfit reasoning.

### Recommended Architecture If Pursued Later
1. Keep try-on strictly **opt-in** behind a separate feature flag and consent screen.
2. Process asynchronously via a background job queue (or dedicated worker service, per PRD §5 architecture note) rather than blocking Next.js Route Handlers.
3. Store user reference photos in a separate private Supabase Storage bucket with automatic TTL expiration (e.g., 24 hours unless explicitly saved) and full deletion support.
4. Clearly label generated try-on previews as **AI-generated visual approximations**, never exact fit guarantees.

### Recommendation
**Defer implementation until after Release 1–2 beta validation.** Prioritize wardrobe activation, outfit recommendation trust, and Indian ethnic metadata quality first.

---

## 2. Native Android & iOS Expansion Path (PRD §8 Phase 8 & §16.4)

Release 1 ships as a **mobile-first responsive web application**. When usage metrics (PRD §15: weekly active users, wardrobe depth, camera upload frequency) justify native apps:

- **Shared backend unchanged:** All business logic, auth, RLS, Storage, Gemini orchestration, and Weather endpoints already live behind clean JSON Next.js Route Handlers (`/api/*`) and Supabase Auth/Postgres.
- **Recommended mobile path:** Start with **React Native (Expo)** reusing TypeScript domain types (`src/types/domain.ts`) and Zod schemas (`src/lib/validations/*`) from a shared workspace package, adding native camera capture, offline wardrobe caching, and push notifications for daily Outfit Calendar reminders.
- **Trigger criteria:** Build native apps only after mobile web usage demonstrates sustained retention and friction points that mobile web cannot solve cleanly (e.g., background camera batch uploads or native reminders).
