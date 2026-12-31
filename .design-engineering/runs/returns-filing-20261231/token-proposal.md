# Token Proposal — Returns Filing (`10359:304205`)

- **Coverage:** 100% of all 20 screens in `Returns filing` (`jBNPZYJE5jGmNmkLvLOju6:10359:304205`) inspected via `get_variable_defs` and `get_design_context`.
- **Single authored runtime source:** Propose `src/styles/tokens.css` (Tailwind v4 `@theme` + CSS custom properties) if greenfield, OR map directly to existing repo CSS variables once `BLK-REPO-001` is resolved.
- **Primary font:** `IBM Plex Sans` (load via `next/font/google` weights `400`, `500`, `600`, `700`; verify whether `100` is strictly needed).
- **Accessibility flags to check at H2/H3:**
  - `#ff2323` (`Accents/Red (Error)/500`) on `#ffffff` has contrast ~3.9:1 (below WCAG AA 4.5:1 for normal text); prefer `var(--color-error-strong)` (`#dc2626`, 4.83:1) for body error text while keeping `#ff2323` only for large/non-text indicators if approved.
  - `#888888` (`Grey-black/400`) on `#ffffff` is 3.54:1 — use only for disabled/non-essential placeholder accents, never for primary form labels.
