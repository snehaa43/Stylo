import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const MIGRATION_PATH = path.resolve(
  process.cwd(),
  "supabase/migrations/20261215000001_create_profiles.sql"
);

describe("Phase 1 profiles migration & RLS policy definitions", () => {
  const sql = readFileSync(MIGRATION_PATH, "utf-8");

  it("defines the profiles table with PRD §9 columns and auth.users FK", () => {
    expect(sql).toMatch(/CREATE TABLE IF NOT EXISTS public\.profiles/i);
    expect(sql).toMatch(
      /id UUID PRIMARY KEY REFERENCES auth\.users \(id\) ON DELETE CASCADE/i
    );
    expect(sql).toMatch(/\bname TEXT\b/i);
    expect(sql).toMatch(/\bavatar_url TEXT\b/i);
    expect(sql).toMatch(/\bbudget NUMERIC/i);
    expect(sql).toMatch(/\bcreated_at TIMESTAMPTZ/i);
    expect(sql).toMatch(/\bupdated_at TIMESTAMPTZ/i);
  });

  it("creates signup auto-provisioning and updated_at triggers", () => {
    expect(sql).toMatch(/CREATE TRIGGER on_auth_user_created/i);
    expect(sql).toMatch(/AFTER INSERT ON auth\.users/i);
    expect(sql).toMatch(/CREATE TRIGGER set_profiles_updated_at/i);
    expect(sql).toMatch(/BEFORE UPDATE ON public\.profiles/i);
  });

  it("enables RLS, revokes anon access, and scopes policies to auth.uid()", () => {
    expect(sql).toMatch(/REVOKE ALL ON TABLE public\.profiles FROM anon/i);
    expect(sql).toMatch(/ALTER TABLE public\.profiles ENABLE ROW LEVEL SECURITY/i);
    expect(sql).toMatch(/FOR SELECT[\s\S]*?USING \(\(SELECT auth\.uid\(\)\) = id\)/i);
    expect(sql).toMatch(
      /FOR INSERT[\s\S]*?WITH CHECK \(\(SELECT auth\.uid\(\)\) = id\)/i
    );
    expect(sql).toMatch(
      /FOR UPDATE[\s\S]*?USING \(\(SELECT auth\.uid\(\)\) = id\)[\s\S]*?WITH CHECK \(\(SELECT auth\.uid\(\)\) = id\)/i
    );
  });

  it("does not create later-phase tables in Phase 1", () => {
    const outOfScopeTables = [
      "style_profiles",
      "wardrobe_items",
      "outfits",
      "outfit_items",
      "outfit_feedback",
      "outfit_history",
      "outfit_calendar",
      "shopping_items",
      "style_preferences",
      "chat_sessions",
      "chat_messages",
    ];
    for (const table of outOfScopeTables) {
      expect(sql).not.toMatch(new RegExp(`CREATE TABLE.*\\b${table}\\b`, "i"));
    }
  });
});
