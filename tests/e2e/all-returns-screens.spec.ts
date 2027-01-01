import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const WCAG_ROUTES = [
  { name: "returns-list", url: "/returns" },
  { name: "step1-income-initial", url: "/returns/file?fixture=initial" },
  { name: "step1-income-entries", url: "/returns/file?fixture=entries" },
  { name: "step1-income-modal", url: "/returns/file?fixture=modal" },
  { name: "step1-deductions", url: "/returns/file?tab=deductions" },
  { name: "step1-adjustments", url: "/returns/file?tab=adjustments" },
  { name: "step1-withheld-taxes", url: "/returns/file?tab=withheld-taxes" },
  { name: "step1-others", url: "/returns/file?tab=others" },
  { name: "step2-accommodation", url: "/returns/file?step=accommodation" },
  { name: "overlay-processing", url: "/returns/file?step=accommodation&overlay=processing" },
  { name: "overlay-save-or-submit", url: "/returns/file?step=accommodation&overlay=save-or-submit" },
  { name: "overlay-confirm-submit", url: "/returns/file?step=accommodation&overlay=confirm-submit" },
  { name: "step3-staff-registered", url: "/returns/file?step=support-staff&staffTab=registered" },
  { name: "step3-staff-unregistered", url: "/returns/file?step=support-staff&staffTab=unregistered" },
  { name: "step4-assets", url: "/returns/file?step=assets" },
  { name: "step5-reliefs", url: "/returns/file?step=reliefs" },
] as const;

test.describe("Mode A — Full Route E2E & WCAG 2.2 AA Gates (All 19 Unique Screens)", () => {
  for (const r of WCAG_ROUTES) {
    test(`WCAG 2.2 AA axe-core scan has zero violations for ${r.name}`, async ({ page }) => {
      const consoleErrors: string[] = [];
      const failedRequests: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("response", (res) => {
        if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
      });

      await page.goto(r.url, { waitUntil: "domcontentloaded" });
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

  test("end-to-end returns filing journey from /returns through all 5 steps to submit confirmation", async ({
    page,
  }) => {
    await page.goto("/returns", { waitUntil: "domcontentloaded" });
    await page.waitForSelector('[data-ready="true"]');
    await expect(page.getByRole("heading", { name: "My Tax Returns" })).toBeVisible();

    await page.getByRole("link", { name: "FILE RETURNS" }).click();
    await expect(page).toHaveURL(/\/returns\/file/);

    // Step 1 -> Step 2 -> Step 3 -> Step 4 -> Step 5
    await page.getByRole("tab", { name: "OTHERS" }).click();
    await page.getByRole("button", { name: "SAVE INCOME STATEMENT" }).click();
    await expect(
      page.getByRole("heading", { name: "Mandatory Disclosure of Accommodation" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "SAVE ACCOMMODATION DISCLOSURE" }).click();
    await page.getByRole("button", { name: "CONTINUE FILING", exact: true }).click();
    await expect(page.getByRole("tab", { name: "registered", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "PROCEED" }).click();
    await expect(page.getByRole("heading", { name: "Assets" })).toBeVisible();

    await page.getByRole("button", { name: "PROCEED" }).click();
    await page.getByRole("button", { name: "SUBMIT RETURNS", exact: true }).click();
    await page
      .getByRole("dialog", { name: "Continue filing" })
      .getByRole("button", { name: "SUBMIT RETURNS", exact: true })
      .click();
    const confirmDialog = page.getByRole("dialog", { name: "Submit returns" });
    await expect(
      confirmDialog.getByRole("button", { name: "YES, SUBMIT", exact: true }),
    ).toBeDisabled();
    await confirmDialog.getByRole("checkbox").check();
    await confirmDialog.getByRole("button", { name: "YES, SUBMIT", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Return submission queued");
  });

  test("NTAA 2025/2026 live computation, Tenant Rent Relief validation, and Section 101 late filing penalties", async ({
    page,
  }) => {
    await page.goto("/returns/file?fixture=entries&filingDate=2027-06-15", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector('[data-ready="true"]');

    // Late filing (2027-06-15 = 3 months past 2027-03-31) shows Section 101 filing penalty in RETURNS REVIEW
    const review = page.getByRole("complementary", { name: "Returns review" });
    await expect(review).toContainText("NTAA 2025 (2026)");
    await expect(review).toContainText("CRA abolished (₦0.00)");
    await expect(review).toContainText("Late Filing Penalty (3m, §101)");
    await expect(review).toContainText("200,000.00");
    await expect(review).toContainText("Total Collectible");

    // Regime subtitle is removed from filing page header
    await expect(
      page.getByText("2026 NTAA Regime • Statutory Deadline: 31 Mar 2027"),
    ).toHaveCount(0);

    // Navigate to Step 2 Accommodation and validate Tenant Rent Relief (₦1,000,000 -> ₦200,000 post-tax)
    await page.getByRole("button", { name: /Mandatory Accommodation Disclosure/i }).click();
    await page.getByLabel(/Ownership Type/i).selectOption("Tenant");

    // Verify form fields scroll vertically while the static CTA wrapper stays outside overflow
    const formScrollMetrics = await page.evaluate(() => {
      const scrollEl = document.querySelector('[data-form-scroll="true"]');
      const actionsEl = document.querySelector('[data-form-actions="true"]');
      return {
        overflowY: scrollEl ? getComputedStyle(scrollEl).overflowY : null,
        scrollHeight: scrollEl?.scrollHeight ?? 0,
        clientHeight: scrollEl?.clientHeight ?? 0,
        actionsOutsideScroll:
          Boolean(scrollEl && actionsEl) && !scrollEl!.contains(actionsEl!),
      };
    });
    expect(formScrollMetrics.overflowY).toBe("auto");
    expect(formScrollMetrics.scrollHeight).toBeGreaterThan(formScrollMetrics.clientHeight);
    expect(formScrollMetrics.actionsOutsideScroll).toBe(true);
    await page.getByLabel(/Declared Annual Rent/i).fill("1000000");
    await page.getByLabel(/Rent Receipt Amount/i).fill("1000000");
    await page.locator('input[type="file"]').setInputFiles({
      name: "rent-receipt-2026.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n%rent-receipt"),
    });
    await page.getByRole("button", { name: "VALIDATE RENT RECEIPT" }).click();
    await expect(review).toContainText("Validated Rent Relief");
    await expect(review).toContainText("200,000.00");

    // Run axe-core WCAG 2.2 AA scan on the live Rent Relief + Section 101 Penalties state
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
