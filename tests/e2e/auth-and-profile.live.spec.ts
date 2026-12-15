/**
 * Live Authenticated End-to-End Test (PRD §8 & §13)
 *
 * Verifies against a real Supabase dev/test project:
 *   1. User signs in with email/password.
 *   2. Signed-in user accesses /dashboard and sees personalized greeting.
 *   3. Signed-in user updates basic profile data on /profile and verifies persistence after reload.
 *   4. Signed-in user logs out and can no longer access /dashboard.
 *
 * Requires:
 *   NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY configured in the running app
 *   E2E_TEST_EMAIL & E2E_TEST_PASSWORD set for a test user in your dev/test Supabase project
 */
import { expect, test } from "@playwright/test";

const E2E_EMAIL = process.env.E2E_TEST_EMAIL;
const E2E_PASSWORD = process.env.E2E_TEST_PASSWORD;
const hasLiveCredentials = Boolean(E2E_EMAIL && E2E_PASSWORD);

test.describe("Live auth, protected access, profile persistence, and logout", () => {
  test.skip(
    !hasLiveCredentials,
    "Requires live Supabase dev/test project plus E2E_TEST_EMAIL and E2E_TEST_PASSWORD."
  );

  test("sign in, update profile, verify persistence, and sign out", async ({
    page,
  }) => {
    const updatedName = `Stylo E2E ${Date.now().toString().slice(-4)}`;

    // 1. Sign in
    await page.goto("/login");
    await page.getByLabel(/^Email$/i).fill(E2E_EMAIL!);
    await page.getByLabel(/^Password$/i).fill(E2E_PASSWORD!);
    await page.getByRole("button", { name: /^Sign in$/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: /Hello,/i })).toBeVisible();

    // 2. Navigate to /profile and update basic profile data
    await page.goto("/profile");
    await page.getByLabel(/Display name/i).fill(updatedName);
    await page.getByLabel(/Monthly clothing budget/i).fill("4500");
    await page.getByRole("button", { name: /Save changes/i }).click();
    await expect(page.getByText(/Your profile has been saved/i)).toBeVisible();

    // 3. Reload and confirm database persistence
    await page.reload();
    await expect(page.getByLabel(/Display name/i)).toHaveValue(updatedName);
    await expect(page.getByLabel(/Monthly clothing budget/i)).toHaveValue("4500");

    // 4. Logout from /settings and confirm session invalidation
    await page.goto("/settings");
    await page.getByRole("button", { name: /Sign out of Stylo/i }).click();
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  });
});
