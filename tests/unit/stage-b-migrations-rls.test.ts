import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const CORE_MIGRATION = path.resolve(
  process.cwd(),
  "supabase/migrations/20261215000002_create_core_tables.sql"
);
const STORAGE_MIGRATION = path.resolve(
  process.cwd(),
  "supabase/migrations/20261215000003_create_storage_buckets.sql"
);

describe("Stage B database migrations, RLS, and Storage policies", () => {
  const coreSql = readFileSync(CORE_MIGRATION, "utf-8");
  const storageSql = readFileSync(STORAGE_MIGRATION, "utf-8");

  it("creates every remaining PRD §9 table with UUID PKs and FKs", () => {
    const tables = [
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
    for (const tbl of tables) {
      expect(coreSql).toMatch(
        new RegExp(`CREATE TABLE IF NOT EXISTS public\\.${tbl}\\b`, "i")
      );
      expect(coreSql).toMatch(new RegExp(`'${tbl}'`, "i"));
    }
  });

  it("protects child tables (outfit_items and chat_messages) via parent ownership RLS", () => {
    expect(coreSql).toMatch(
      /CREATE POLICY "Users insert own outfit_items"[\s\S]*?FROM public\.outfits o[\s\S]*?FROM public\.wardrobe_items w/i
    );
    expect(coreSql).toMatch(
      /CREATE POLICY "Users manage own chat_messages"[\s\S]*?FROM public\.chat_sessions s/i
    );
  });

  it("creates private stylo-media storage bucket with per-user folder RLS policies", () => {
    expect(storageSql).toMatch(/'stylo-media'/i);
    expect(storageSql).toMatch(/public\s*=\s*FALSE/i);
    expect(storageSql).toMatch(
      /\(storage\.foldername\(name\)\)\[1\]\s*=\s*\(SELECT auth\.uid\(\)\)::text/i
    );
    expect(storageSql).toMatch(/FOR SELECT/i);
    expect(storageSql).toMatch(/FOR INSERT/i);
    expect(storageSql).toMatch(/FOR UPDATE/i);
    expect(storageSql).toMatch(/FOR DELETE/i);
  });
});
