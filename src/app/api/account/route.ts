import type { NextRequest } from "next/server";
import {
  enforceUserRateLimit,
  jsonError,
  jsonOk,
  requireApiUser,
} from "@/lib/api/helpers";
import { purgeAllUserStorageObjects } from "@/lib/api/upload";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteAccountSchema } from "@/lib/validations/account";

/**
 * Full account and data deletion workflow (PRD §7.1, §12.1):
 * 1. Verifies authenticated user via server session.
 * 2. Purges all user-owned images from Supabase Storage (`{user_id}/*`).
 * 3. Deletes `auth.users` via server-only admin client (cascades to `profiles`
 *    and all child tables via ON DELETE CASCADE).
 * 4. Signs out the active session cookie.
 */
export async function DELETE(request: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { user, supabase } = auth.ctx;

  const rateLimited = enforceUserRateLimit(user.id, "account", 5, 60_000);
  if (rateLimited) return rateLimited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400);
  }

  const parsed = deleteAccountSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? 'Type "DELETE" to confirm.',
      400
    );
  }

  const admin = createAdminClient();
  if (!admin) {
    return jsonError(
      "Account deletion requires SUPABASE_SERVICE_ROLE_KEY to be configured on the server.",
      503
    );
  }

  // 1. Delete user's stored media first (before auth user removal)
  await purgeAllUserStorageObjects(admin, user.id);

  // 2. Delete auth user (ON DELETE CASCADE cleans up profiles and all user tables)
  const { error: deleteErr } = await admin.auth.admin.deleteUser(user.id);
  if (deleteErr) {
    return jsonError("Could not delete account right now.", 500);
  }

  // 3. Clear session cookies
  await supabase.auth.signOut();

  return jsonOk({
    message: "Your account, database records, and stored images have been deleted.",
  });
}
