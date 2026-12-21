import { expect, test } from "@playwright/test";

test.describe("Public routes and navigation", () => {
  test("renders landing page with clickable signup and feature CTAs", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const exploreBtn = page.getByRole("button", { name: /Explore features/i });
    await expect(exploreBtn).toBeVisible();
    await exploreBtn.click();
    await expect
      .poll(async () => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(200);

    await page.evaluate(() => window.scrollTo(0, 0));
    const ctaLink = page.getByRole("link", { name: /Create your account/i });
    await expect(ctaLink).toHaveAttribute("href", "/signup");
    await ctaLink.click();
    await expect(page).toHaveURL(/\/signup/);
  });

  test("renders /about, /features, /privacy, and /terms", async ({ page }) => {
    await page.goto("/about");
    await expect(
      page.getByRole("heading", {
        name: /Understanding both the person and their wardrobe/i,
      })
    ).toBeVisible();

    await page.goto("/features");
    await expect(
      page.getByRole("heading", { name: /Built step by step/i })
    ).toBeVisible();

    await page.goto("/privacy");
    await expect(
      page.getByRole("heading", { name: /Privacy Policy/i })
    ).toBeVisible();
    await expect(page.getByText(/require[s]? formal legal review/i)).toBeVisible();

    await page.goto("/terms");
    await expect(
      page.getByRole("heading", { name: /Terms of Service/i })
    ).toBeVisible();
    await expect(page.getByText(/require[s]? formal legal review/i)).toBeVisible();
  });
});

test.describe("Auth forms validation and callback error handling", () => {
  test("validates signup form inputs client-side with Zod", async ({ page }) => {
    await page.goto("/signup");
    await page.getByRole("button", { name: /^Create account$/i }).click();

    await expect(
      page.getByText(/Name must be at least 2 characters/i)
    ).toBeVisible();
    await expect(page.getByText(/Email is required/i)).toBeVisible();
  });

  test("validates login and forgot-password forms without demo login", async ({
    page,
  }) => {
    await page.goto("/login");
    await expect(
      page.getByRole("button", { name: /Continue with Demo Account/i })
    ).toHaveCount(0);
    await page.getByRole("button", { name: /^Sign in$/i }).click();
    await expect(page.getByText(/Email is required/i)).toBeVisible();

    await page.goto("/forgot-password");
    await page.getByLabel(/Email/i).fill("invalid-email");
    await page.getByRole("button", { name: /Send reset link/i }).click();
    await expect(page.getByText(/Enter a valid email address/i)).toBeVisible();
  });

  test("handles missing code and OAuth provider errors on /auth/callback", async ({
    page,
  }) => {
    await page.goto("/auth/callback");
    await expect(page).toHaveURL(/\/login\?error=missing_code/);
    await expect(
      page.getByText(/authentication link is incomplete or expired/i)
    ).toBeVisible();

    await page.goto("/auth/callback?error=access_denied");
    await expect(page).toHaveURL(/\/login\?error=oauth_error/);
    await expect(
      page.getByText(/Sign-in with your provider was cancelled/i)
    ).toBeVisible();
  });
});

test.describe("Protected route enforcement for signed-out users", () => {
  for (const protectedPath of ["/dashboard", "/profile", "/settings"]) {
    test(`redirects unauthenticated visitor from ${protectedPath} to /login`, async ({
      page,
    }) => {
      await page.goto(protectedPath);
      await expect(page).toHaveURL(
        new RegExp(`/login\\?next=${encodeURIComponent(protectedPath)}`)
      );
      await expect(
        page.getByRole("heading", { name: /Welcome back/i })
      ).toBeVisible();
    });
  }
});
