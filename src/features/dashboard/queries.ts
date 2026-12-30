import { hydrateOutfits, mapWardrobeRows } from "@/lib/api/mappers";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Outfit, PaginatedResult, WardrobeItem } from "@/types/domain";

export interface DashboardInitialData {
  wardrobe: PaginatedResult<WardrobeItem>;
  savedOutfits: PaginatedResult<Outfit>;
}

/**
 * Fetches initial Dashboard wardrobe & saved outfit slices directly on the
 * server in parallel, eliminating the client-side auth + API waterfall.
 */
export async function getDashboardInitialData(
  userId: string
): Promise<DashboardInitialData | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const [
      { data: wardrobeRows, count: wardrobeCount, error: wardrobeError },
      { data: outfitRows, count: outfitCount, error: outfitError },
    ] = await Promise.all([
      supabase
        .from("wardrobe_items")
        .select("*", { count: "exact" })
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .range(0, 3),
      supabase
        .from("outfits")
        .select("*", { count: "exact" })
        .eq("user_id", userId)
        .eq("is_saved", true)
        .order("created_at", { ascending: false })
        .range(0, 2),
    ]);

    if (wardrobeError || outfitError) {
      return null;
    }

    const [mappedWardrobe, hydratedOutfits] = await Promise.all([
      mapWardrobeRows(supabase, wardrobeRows ?? []),
      hydrateOutfits(supabase, outfitRows ?? []),
    ]);

    const totalWardrobe = wardrobeCount ?? mappedWardrobe.length;
    const totalOutfits = outfitCount ?? hydratedOutfits.length;

    return {
      wardrobe: {
        items: mappedWardrobe,
        page: 1,
        pageSize: 4,
        total: totalWardrobe,
        hasMore: mappedWardrobe.length < totalWardrobe,
      },
      savedOutfits: {
        items: hydratedOutfits,
        page: 1,
        pageSize: 3,
        total: totalOutfits,
        hasMore: hydratedOutfits.length < totalOutfits,
      },
    };
  } catch {
    return null;
  }
}
