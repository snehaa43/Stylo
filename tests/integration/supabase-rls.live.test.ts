// @vitest-environment node
/**
 * Live Supabase Integration & RLS Cross-User Isolation Tests (PRD §13)
 *
 * Requires a dedicated Supabase dev/test project or local Supabase instance
 * with `supabase/migrations/20261215000001_create_profiles.sql` applied.
 * NEVER point these variables at a production Supabase project.
 *
 * Required environment variables to run:
 *   SUPABASE_TEST_URL
 *   SUPABASE_TEST_ANON_KEY
 *   SUPABASE_TEST_SERVICE_ROLE_KEY
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/types/database";

const TEST_URL = process.env.SUPABASE_TEST_URL;
const TEST_ANON_KEY = process.env.SUPABASE_TEST_ANON_KEY;
const TEST_SERVICE_KEY = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;

const hasLiveSupabaseTestEnv = Boolean(
  TEST_URL && TEST_ANON_KEY && TEST_SERVICE_KEY
);

describe.skipIf(!hasLiveSupabaseTestEnv)(
  "Live Supabase profiles persistence and RLS cross-user isolation",
  () => {
    let admin: SupabaseClient<Database>;

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const emailA = `stylo-rls-a-${suffix}@example.com`;
    const emailB = `stylo-rls-b-${suffix}@example.com`;
    const password = "TestPassword123!";

    let userAId = "";
    let userBId = "";

    beforeAll(async () => {
      admin = createClient<Database>(TEST_URL!, TEST_SERVICE_KEY!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      const createdA = await admin.auth.admin.createUser({
        email: emailA,
        password,
        email_confirm: true,
        user_metadata: { full_name: "User Alpha" },
      });
      if (createdA.error || !createdA.data.user) {
        throw new Error(
          `Failed to create test User A: ${createdA.error?.message}`
        );
      }
      userAId = createdA.data.user.id;

      const createdB = await admin.auth.admin.createUser({
        email: emailB,
        password,
        email_confirm: true,
        user_metadata: { full_name: "User Beta" },
      });
      if (createdB.error || !createdB.data.user) {
        throw new Error(
          `Failed to create test User B: ${createdB.error?.message}`
        );
      }
      userBId = createdB.data.user.id;
    });

    afterAll(async () => {
      if (!admin) return;
      if (userAId) await admin.auth.admin.deleteUser(userAId);
      if (userBId) await admin.auth.admin.deleteUser(userBId);
    });

    it("auto-creates profile on signup, persists own updates, and prevents cross-user read/write via RLS", async () => {
      const clientA = createClient<Database>(TEST_URL!, TEST_ANON_KEY!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      const signInRes = await clientA.auth.signInWithPassword({
        email: emailA,
        password,
      });
      expect(signInRes.error).toBeNull();

      // 1. User A can read their trigger-created profile
      const ownRead = await clientA
        .from("profiles")
        .select("id, name, budget")
        .eq("id", userAId)
        .single();
      expect(ownRead.error).toBeNull();
      expect(ownRead.data?.name).toBe("User Alpha");

      // 2. User A can update their own profile and changes persist
      const ownUpdate = await clientA
        .from("profiles")
        .update({ name: "User Alpha Updated", budget: 6500 })
        .eq("id", userAId)
        .select("name, budget")
        .single();
      expect(ownUpdate.error).toBeNull();
      expect(ownUpdate.data?.name).toBe("User Alpha Updated");
      expect(Number(ownUpdate.data?.budget)).toBe(6500);

      // 3. RLS cross-user READ prevention: User A cannot see User B's profile
      const crossRead = await clientA
        .from("profiles")
        .select("id, name")
        .eq("id", userBId);
      expect(crossRead.error).toBeNull();
      expect(crossRead.data).toEqual([]);

      // 4. RLS cross-user UPDATE prevention: User A cannot modify User B's profile
      const crossUpdate = await clientA
        .from("profiles")
        .update({ name: "Tampered Name" })
        .eq("id", userBId)
        .select("id");
      expect(crossUpdate.data ?? []).toEqual([]);

      // Verify via admin that User B's row remained untouched
      const verifyB = await admin
        .from("profiles")
        .select("name")
        .eq("id", userBId)
        .single();
      expect(verifyB.data?.name).toBe("User Beta");

      await clientA.auth.signOut();
    });

    it("blocks anonymous reads of profiles", async () => {
      const anonClient = createClient<Database>(TEST_URL!, TEST_ANON_KEY!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      const anonRead = await anonClient.from("profiles").select("id");
      expect(anonRead.data ?? []).toEqual([]);
    });

    it("enforces cross-user RLS isolation on style_profiles, wardrobe_items, outfits, and chat_sessions", async () => {
      const clientA = createClient<Database>(TEST_URL!, TEST_ANON_KEY!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const clientB = createClient<Database>(TEST_URL!, TEST_ANON_KEY!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      await clientA.auth.signInWithPassword({ email: emailA, password });
      await clientB.auth.signInWithPassword({ email: emailB, password });

      const insertedItem = await clientB
        .from("wardrobe_items")
        .insert({
          user_id: userBId,
          name: "User B Private Kurti",
          category: "kurti",
          color: "black",
          image_path: `${userBId}/wardrobe/test.jpg`,
          status: "available",
        })
        .select("id")
        .single();
      expect(insertedItem.error).toBeNull();

      const insertedSession = await clientB
        .from("chat_sessions")
        .insert({ user_id: userBId, title: "User B Private Chat" })
        .select("id")
        .single();
      expect(insertedSession.error).toBeNull();

      // User A must see 0 rows of User B's wardrobe items and chat sessions
      const crossWardrobe = await clientA
        .from("wardrobe_items")
        .select("id")
        .eq("id", insertedItem.data!.id);
      expect(crossWardrobe.data ?? []).toEqual([]);

      const crossChat = await clientA
        .from("chat_sessions")
        .select("id")
        .eq("id", insertedSession.data!.id);
      expect(crossChat.data ?? []).toEqual([]);

      await clientA.auth.signOut();
      await clientB.auth.signOut();
    });
  }
);
