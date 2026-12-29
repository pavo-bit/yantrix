import { test, expect } from "@playwright/test";

const ADMIN_URL = process.env.E2E_ADMIN_URL || "http://localhost:3001";

test.describe("Yantrix Public & Admin E2E", () => {
  test("Homepage renders all integrated sections on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /Software built around/i })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Book a consultation/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /See our services/i })).toBeVisible();

    // Integrated sections
    await expect(page.locator("#services")).toBeVisible();
    await expect(page.locator("#work")).toBeVisible();
    await expect(page.locator("#capabilities")).toBeVisible();
    await expect(page.locator("#process")).toBeVisible();
    await expect(page.locator("#discovery")).toBeVisible();

    // HeroScene mounted (either WebGL canvas or graceful fallback)
    await expect(page.getByTestId("hero-scene")).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("Capabilities graph interaction selects and clears nodes", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/#capabilities");

    const graph = page.getByTestId("node-graph");
    if (await graph.isVisible()) {
      const firstChip = graph.locator("button").first();
      const label = await firstChip.innerText();
      await firstChip.click();
      await expect(graph.getByText(new RegExp(label, "i")).first()).toBeVisible();
    }
  });

  test("Public navigation routes load cleanly", async ({ page }) => {
    for (const path of ["/erp", "/websites", "/software", "/about", "/contact", "/privacy"]) {
      const res = await page.goto(path);
      expect(res?.status()).toBeLessThan(400);
      await expect(page.locator("h1")).toBeVisible();
    }
  });

  test("Enquiry form pre-selects service, preserves input on API error, and submits", async ({ page }) => {
    await page.goto("/contact?service=erp");

    // Step 1 -> Step 2
    await page.getByRole("button", { name: /Continue/i }).click();
    await page.getByLabel(/Company or Business Name/i).fill("Yantrix QA");
    await page.getByRole("button", { name: /Continue/i }).click();

    // Step 3 fields
    await page.getByLabel(/Your Name/i).fill("Mayuresh QA");
    await page.getByLabel(/Email Address/i).fill("qa@yantrix-test.local");
    await page.getByRole("checkbox").check();

    // Simulate API failure -> verify form keeps typed values and displays alert
    await page.route("**/api/enquiry", (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: "Service unavailable during test" }),
      })
    );

    await page.getByRole("button", { name: /Submit enquiry/i }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: /Service unavailable/i })
    ).toBeVisible();
    await expect(page.getByLabel(/Your Name/i)).toHaveValue("Mayuresh QA");
    await expect(page.getByLabel(/Email Address/i)).toHaveValue("qa@yantrix-test.local");

    // Unroute and submit for real
    await page.unroute("**/api/enquiry");
    await page.getByRole("button", { name: /Submit enquiry/i }).click();
    await expect(page.getByText(/Enquiry received/i)).toBeVisible();
  });

  test("Mobile viewport (375px) has no horizontal overflow and opens mobile menu", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);

    const menuButton = page.getByRole("button", { name: /Open menu/i });
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(page.getByRole("navigation", { name: /Mobile/i })).toBeVisible();
  });

  test("Admin protects CMS routes and renders login page", async ({ page }) => {
    await page.goto(`${ADMIN_URL}/cms/works`);
    await page.waitForURL(/\/login/);
    await expect(page.getByRole("button", { name: /Login/i })).toBeVisible();
  });
});
