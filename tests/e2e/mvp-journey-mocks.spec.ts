import { expect, test } from "@playwright/test";

const demoAndMocksEnabled =
  process.env.ENABLE_DEMO_LOGIN === "true" &&
  process.env.NEXT_PUBLIC_USE_MOCKS === "true";

test.describe("Stage A MVP journey on mock data", () => {
  test.skip(
    !demoAndMocksEnabled,
    "Run with ENABLE_DEMO_LOGIN=true and NEXT_PUBLIC_USE_MOCKS=true to click through the protected MVP journey on mock data."
  );

  test("clicks through onboarding, Style DNA, wardrobe add, AI Stylist, saved outfits, and secondary tools", async ({
    page,
  }) => {
    // 1. Sign in via local demo account
    await page.goto("/login");
    await page
      .getByRole("button", { name: /Continue with Demo Account/i })
      .click();
    await expect(page).toHaveURL(/\/dashboard/);

    // 2. Onboarding flow
    await page.goto("/onboarding");
    await expect(
      page.getByRole("heading", { name: /Welcome to Stylo/i })
    ).toBeVisible();
    await page.getByRole("link", { name: /Start setup/i }).click();
    await expect(page).toHaveURL(/\/onboarding\/profile/);
    await page.getByRole("link", { name: /^Skip$/i }).click();
    await expect(page).toHaveURL(/\/onboarding\/style/);
    await page.getByRole("button", { name: /Continue/i }).click();
    await expect(page).toHaveURL(/\/onboarding\/preferences/);
    await page.getByRole("button", { name: /Continue/i }).click();
    await expect(page).toHaveURL(/\/onboarding\/budget/);
    await page.getByRole("button", { name: /Finish setup/i }).click();
    await expect(page).toHaveURL(/\/onboarding\/complete/);
    await expect(
      page.getByRole("heading", { name: /Your Style DNA is ready/i })
    ).toBeVisible();

    // 3. View Style DNA
    await page.goto("/style-dna");
    await expect(
      page.getByRole("heading", { name: /Your Style DNA/i })
    ).toBeVisible();

    // 4. Add a wardrobe item with editable AI-style review
    await page.goto("/wardrobe/add");
    await page.getByRole("button", { name: /Analyze attributes/i }).click();
    await expect(page.getByText(/AI detection review/i)).toBeVisible();
    await page.getByLabel(/Item name/i).fill("Sage Cotton Kurta");
    await page.getByLabel(/Primary color/i).fill("sage");
    await page.getByRole("button", { name: /Save to Wardrobe/i }).click();
    await expect(page).toHaveURL(/\/wardrobe$/);
    await expect(page.getByText("Sage Cotton Kurta")).toBeVisible();

    // 5. Generate outfits in AI Stylist, save & rate
    await page.goto("/stylist");
    await page
      .getByRole("button", { name: /Generate outfit recommendations/i })
      .click();
    await expect(
      page.getByRole("heading", { name: /Recommended outfits/i })
    ).toBeVisible();
    await page.getByRole("button", { name: /Save outfit/i }).first().click();
    await expect(page.getByText(/Saved "/i)).toBeVisible();

    // 6. Visit Saved Outfits and smoke-check all remaining PRD routes
    const routesToVerify: [string, RegExp][] = [
      ["/outfits", /Saved Outfits/i],
      ["/discover", /Discover Style Inspiration/i],
      ["/wardrobe/categories", /Wardrobe Categories/i],
      ["/outfit-rescue", /Outfit Rescue/i],
      ["/outfit-check", /Outfit Reality Check/i],
      ["/smart-buy", /Smart Buy/i],
      ["/wardrobe-insights", /Wardrobe Insights/i],
      ["/calendar", /Outfit Calendar/i],
      ["/history", /Outfit History/i],
      ["/style-evolution", /Style Evolution/i],
      ["/chat", /Stylo Chat Assistant/i],
      ["/settings", /Account & data deletion/i],
    ];

    for (const [route, expectedHeading] of routesToVerify) {
      await page.goto(route);
      await expect(
        page.locator("main").getByRole("heading", { name: expectedHeading }).first()
      ).toBeVisible();
    }
  });
});
