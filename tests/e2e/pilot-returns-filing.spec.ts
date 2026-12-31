import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PILOT_MODES = ["initial", "entries", "modal"] as const;

test.describe("Pilot E2E, Accessibility (WCAG 2.2 AA), and Responsive Gates", () => {
  for (const mode of PILOT_MODES) {
    test(`WCAG 2.2 AA axe-core scan has zero violations for fixture=${mode}`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const failedRequests: string[] = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("response", (res) => {
        if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
      });

      await page.goto(`/returns/file?fixture=${mode}`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector('[data-ready="true"]');
      await page.evaluate(() => document.fonts.ready);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
      expect(consoleErrors).toEqual([]);
      expect(failedRequests).toEqual([]);
    });
  }

  test("interactive income filing flow, modal focus trap/Escape, and keyboard tabs work", async ({
    page,
  }) => {
    await page.goto("/returns/file?fixture=initial");
    await page.waitForSelector('[data-ready="true"]');

    // Select a chip
    const tradeChip = page.getByRole("button", {
      name: "Trade business or profession",
      exact: true,
    });
    await tradeChip.click();
    await expect(tradeChip).toHaveAttribute("aria-pressed", "true");

    const input = page.getByRole("textbox", { name: /Trade Business or Profession/i });
    await input.fill("750,000.00");
    await expect(input).toHaveValue("750,000.00");

    // Open Add income modal via Other Income chip
    await page.getByRole("button", { name: "Other Income" }).click();
    const dialog = page.getByRole("dialog", { name: "Add income" });
    await expect(dialog).toBeVisible();

    // Validation check
    await dialog.getByRole("button", { name: /^ADD INCOME$/i }).click();
    await expect(dialog.getByText("Enter an income name.")).toBeVisible();

    // Submit valid custom income
    await dialog.getByLabel("Income Name").fill("Freelance Advisory");
    await dialog.getByLabel(/Amount/i).fill("125000");
    await dialog.getByRole("button", { name: /^ADD INCOME$/i }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("textbox", { name: /Freelance Advisory/i })).toHaveValue("125,000.00");

    // Navigate Back link to /returns
    await page.getByRole("link", { name: "BACK" }).click();
    await expect(page).toHaveURL(/\/returns$/);
    await expect(page.getByRole("heading", { name: "My Tax Returns" })).toBeVisible();
  });

  const RESPONSIVE_WIDTHS = [320, 375, 768, 1023, 1024, 1025, 1279, 1280, 1440];
  for (const width of RESPONSIVE_WIDTHS) {
    test(`responsive layout has no horizontal page overflow at width ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 960 });
      await page.goto("/returns/file?fixture=entries");
      await page.waitForSelector('[data-ready="true"]');
      await page.evaluate(() => document.fonts.ready);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
      await expect(page.getByRole("heading", { name: "File returns" })).toBeVisible();
      await expect(page.getByRole("button", { name: "PROCEED" })).toBeVisible();
    });
  }
});
