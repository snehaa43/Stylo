import { mapWardrobeRows } from "@/lib/api/mappers";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { PaginatedResult, WardrobeItem } from "@/types/domain";

/**
 * Fetches the initial page of wardrobe items directly on the server so
 * `/wardrobe` renders immediately without a client auth + API waterfall.
 */
export async function getInitialWardrobePage(
  userId: string,
  pageSize = 12
): Promise<PaginatedResult<WardrobeItem> | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const { data, count, error } = await supabase
      .from("wardrobe_items")
      .select("*", { count: "exact" })
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(0, pageSize - 1);

    if (error) {
      return null;
    }

    const mapped = await mapWardrobeRows(supabase, data ?? []);
    const total = count ?? mapped.length;

    return {
      items: mapped,
      page: 1,
      pageSize,
      total,
      hasMore: mapped.length < total,
    };
  } catch {
    return null;
  }
}
