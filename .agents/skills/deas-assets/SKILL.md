---
name: deas-assets
description: "Acquire, optimize and reference actual design assets safely Use when design includes icons, images, illustrations or fonts. Do not use when all assets already match registered local files."
---

# deas-assets

Acquire, optimize and reference actual design assets safely

Read [shared contract](../../../docs/shared-contract.md) and the active run manifest before operating.

**Modes:** A / B. **Dependencies:** deas-node-context; deas-repo-audit.

## Trigger
Use when design includes icons, images, illustrations or fonts. Do not use when all assets already match registered local files.

## Inputs
Node evidence, Figma asset references, repo asset/font inventory and rights.

## Outputs
`assets.json`, local SVG components/assets, optimized raster files, font configuration changes if approved.

## Procedure
1. Match existing icon set and asset hashes first. Record source file/node, export format, dimensions, purpose, alt/decorative status, license and checksum.
2. Fetch with remote download_assets or available MCP asset URLs; desktop asset URLs may be temporary/local. If unavailable, request export or use authorized Figma image REST endpoint. Save approved assets locally; never hardcode temporary URLs.
3. Optimize SVG with safe config preserving viewBox, gradients, masks and unique IDs; sanitize scripts/external references; wrap UI icons as React components using currentColor only when semantically correct.
4. Use next/image for raster content with dimensions or fill + sizes; preserve aspect ratio, crop and meaningful alt; prefer appropriate modern format. Do not rasterize normal text or controls.
5. Match font family, weights, metrics and license; use existing next/font config or next/font/local for licensed files. If font missing, report parity blocker, propose fallback explicitly.

## Tools
Figma MCP download_assets, get_design_context, get_screenshot; optional REST images; filesystem, SVGO, sharp or existing image pipeline, next/image, next/font.

## Guardrails and failure modes
- No placeholder icons when actual asset accessible.
- No unauthorized font redistribution or credentials in asset manifest.
- Do not import arbitrary remote SVG as executable markup.

## Done criteria
- [ ] All asset references resolve locally or through approved config
- [ ] SVG and raster optimized without visual loss
- [ ] Missing fonts/assets explicitly block strict parity

## Example
Export the actual ticket illustration as SVG; reuse existing ChevronDown if shape matches; register source/hash.
