# Pilot Visual QA Report — Mode A Step A4 (`returns-filing-20261231`)

**Target route:** `/returns/file` (`fixture=initial|entries|modal`)  
**Reference viewport:** `1440×960`, `DPR 1`, `IBM Plex Sans` (`next/font/google`), light scheme  
**Comparison config:** `pixelmatch` (`threshold: 0.1`, `includeAA: false`) against native `1440×960` Figma PNG exports (`get_screenshot maxDimension=1440`).

## Cycle 1 Measured Results (Pre-Cycle 2 Repair)

| Case | Figma Node | Diff Pixels % | Mode A Target | Geometry (`±2px`) | Font (`IBM Plex Sans`) | Status |
|---|---|---:|---:|---|---|---|
| `pilot-income-initial` | `10350:283617` | 1.721% | ≤ 1.0% | Pass (`49/280/400/48`) | Pass | Cycle 2 repair applied; re-capture pending host `EAGAIN` |
| `pilot-income-entries` | `10356:287054` | 2.132% | ≤ 1.0% | Pass (`49/280/400/48`) | Pass | Cycle 2 repair applied; re-capture pending host `EAGAIN` |
| `pilot-income-modal` | `10356:287813` | 1.495% | ≤ 1.0% | Pass (`480×307` modal) | Pass | Cycle 2 repair applied; re-capture pending host `EAGAIN` |

## Documented Accepted Deviations (Pending H3 Approval)

1. **WCAG 2.2 AA Primary Button Contrast (`DEC-006`):** Figma `Primary/Brand/700` (`#088d45`) with white `14px` text yields `4.28:1` (< `4.5:1` WCAG AA). Upgraded to Figma's own `Primary/Brand/800` (`#0d6e3a`, `6.17:1`) per `docs/shared-contract.md` Rule #1.
2. **Approved Copy Normalization (`DEC-005`):** `Employment` (vs `Employement` on `10350:283617`), `FILING QUEUE (5)` (vs `(6)`), single clean footer (vs duplicate footer on `10350:283617`), and synthetic fixture label `Consulting Bonus` (vs `Extortion` on `10356:287813`).
3. **Neutral Inactive Tab Contrast:** Used `Grey-black/500` (`#6d6d6d`, `5.08:1`) instead of `Grey-black/400` (`#888888`, `3.54:1`) for inactive tabs and `FILING QUEUE` header to pass WCAG 2.2 AA.

## Repair Cycle 2 Changes Applied (Built Successfully; Re-Capture Blocked by Host `EAGAIN`)
- Exact `h-[80px]` (`ReturnsHeader` third row) to eliminate 1px vertical offset across body.
- Modal dialog container focus (`dialog.focus()`) to prevent unsolicited green bottom border on `Income Name` on open, and removed extra drop shadow.
- Pinned `PROCEED` footer spacing in `IncomeStatementStep`.
