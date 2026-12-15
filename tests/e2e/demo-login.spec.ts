import { expect, test } from "@playwright/test";

const demoEnabled = process.env.ENABLE_DEMO_LOGIN === "true";

test.describe("Local MVP demo login", () => {
  test("hides demo login button when demo mode is disabled (production default)", async ({
    page,
  }) => {
    test.skip(demoEnabled, "Runs only when ENABLE_DEMO_LOGIN is not enabled.");

    await page.goto("/login");
    await expect(
      page.getByRole("button", { name: /Continue with Demo Account/i })
    ).toHaveCount(0);
  });

  test("signs in via demo account, persists local profile edits, and signs out", async ({
    page,
  }) => {
    test.skip(
      !demoEnabled,
      "Set ENABLE_DEMO_LOGIN=true to exercise local demo login E2E."
    );

    await page.goto("/login");
    await page
      .getByRole("button", { name: /Continue with Demo Account/i })
      .click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/Local Demo Mode/i)).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Hello, Aanya Sharma \(Demo\)/i })
    ).toBeVisible();

    // Update profile locally and confirm persistence across reload
    await page.goto("/profile");
    await page.getByLabel(/Display name/i).fill("Kabir Mehta");
    await page.getByLabel(/Monthly clothing budget/i).fill("8000");
    await page.getByRole("button", { name: /Save changes/i }).click();
    await expect(
      page.getByText(/Demo profile saved locally in your browser cookie/i)
    ).toBeVisible();

    await page.reload();
    await expect(page.getByLabel(/Display name/i)).toHaveValue("Kabir Mehta");
    await expect(page.getByLabel(/Monthly clothing budget/i)).toHaveValue(
      "8000"
    );

    // Sign out and confirm protected route is blocked again
    await page.goto("/settings");
    await page.getByRole("button", { name: /Sign out of Stylo/i }).click();
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  });
});
