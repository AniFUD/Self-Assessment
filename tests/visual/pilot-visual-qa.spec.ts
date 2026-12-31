import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const QA_ROOT = path.resolve(
  process.cwd(),
  ".design-engineering/runs/returns-filing-20261231/qa",
);

const PILOT_CASES = [
  { id: "pilot-income-initial", nodeId: "10350:283617", fixture: "initial" },
  { id: "pilot-income-entries", nodeId: "10356:287054", fixture: "entries" },
  { id: "pilot-income-modal", nodeId: "10356:287813", fixture: "modal" },
] as const;

test.describe("DEAS Visual QA — Pilot Figma Reference Parity (1440x960)", () => {
  for (const c of PILOT_CASES) {
    test(`captures and compares ${c.id} (${c.nodeId}) against native 1440x960 Figma reference`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 960 });
      await page.goto(`/returns/file?fixture=${c.fixture}`);
      await page.waitForSelector('[data-ready="true"]');
      await page.evaluate(async () => {
        await document.fonts.ready;
        const imgs = Array.from(document.images);
        await Promise.all(
          imgs.map((img) =>
            img.complete
              ? img.decode().catch(() => {})
              : new Promise((res) => {
                  img.onload = res;
                  img.onerror = res;
                }),
          ),
        );
      });

      // Verify all visible images loaded with non-zero natural dimensions
      const brokenImgs = await page.evaluate(() =>
        Array.from(document.images)
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.src),
      );
      expect(brokenImgs).toEqual([]);

      // Capture geometry & typography metrics
      const geometry = await page.evaluate(() => {
        const header = document.querySelector("header")?.getBoundingClientRect();
        const nav = document.querySelector('nav[aria-label="Filing queue"]')?.getBoundingClientRect();
        const aside = document.querySelector('aside[aria-label="Returns review"]')?.getBoundingClientRect();
        const tablist = document.querySelector('[role="tablist"]')?.getBoundingClientRect();
        const dialog = document.querySelector('[role="dialog"]')?.getBoundingClientRect();
        const bodyStyle = getComputedStyle(document.body);
        return {
          fontFamily: bodyStyle.fontFamily,
          topBarHeight: header?.height ?? null,
          filingQueueWidth: nav?.width ?? null,
          returnsReviewWidth: aside?.width ?? null,
          tabBarHeight: tablist?.height ?? null,
          dialogWidth: dialog?.width ?? null,
          dialogHeight: dialog?.height ?? null,
        };
      });

      const caseDir = path.join(QA_ROOT, c.id);
      fs.mkdirSync(caseDir, { recursive: true });
      const actualPath = path.join(caseDir, "actual.png");
      const refPath = path.join(caseDir, "reference.png");
      const diffPath = path.join(caseDir, "diff.png");

      await page.screenshot({ path: actualPath, fullPage: false, animations: "disabled" });

      expect(fs.existsSync(refPath), `Missing native Figma reference at ${refPath}`).toBe(true);

      const refPng = PNG.sync.read(fs.readFileSync(refPath));
      const actualPng = PNG.sync.read(fs.readFileSync(actualPath));
      expect(actualPng.width).toBe(refPng.width);
      expect(actualPng.height).toBe(refPng.height);

      const diffPng = new PNG({ width: refPng.width, height: refPng.height });
      const mismatched = pixelmatch(
        refPng.data,
        actualPng.data,
        diffPng.data,
        refPng.width,
        refPng.height,
        { threshold: 0.1, includeAA: false },
      );
      fs.writeFileSync(diffPath, PNG.sync.write(diffPng));

      const eligible = refPng.width * refPng.height;
      const ratioPct = Number(((mismatched / eligible) * 100).toFixed(3));

      const metrics = {
        id: c.id,
        nodeId: c.nodeId,
        viewport: "1440x960",
        dpr: 1,
        threshold: 0.1,
        includeAA: false,
        eligiblePixels: eligible,
        mismatchedPixels: mismatched,
        diffPercent: ratioPct,
        modeATargetPercent: 1.0,
        geometry,
        verdict: ratioPct <= 1.0 ? "pass" : "needs_repair",
        capturedAt: new Date().toISOString(),
      };
      fs.writeFileSync(path.join(caseDir, "metrics.json"), JSON.stringify(metrics, null, 2) + "\n");

      // Geometry gates (Mode A ±2 CSS px)
      expect(Math.abs((geometry.topBarHeight ?? 0) - 48)).toBeLessThanOrEqual(2);
      expect(Math.abs((geometry.filingQueueWidth ?? 0) - 280)).toBeLessThanOrEqual(2);
      expect(Math.abs((geometry.returnsReviewWidth ?? 0) - 400)).toBeLessThanOrEqual(2);
      expect(Math.abs((geometry.tabBarHeight ?? 0) - 48)).toBeLessThanOrEqual(2);
      expect(geometry.fontFamily.toLowerCase()).toContain("ibm plex sans");
    });
  }
});
