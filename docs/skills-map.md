# Skills map

| Skill | Phase | Mode | Dependencies | Purpose |
|---|---|---|---|---|
| `deas-orchestrate` | Discovery | A / B | None | Coordinate scoped, resumable Figma-to-Next.js conversions |
| `deas-repo-audit` | Discovery | A / B | deas-orchestrate | Discover existing architecture, reusable components and baseline failures |
| `deas-inventory` | Discovery | A; B scoped optional | deas-repo-audit | Enumerate Figma scope and identify duplicate and near-duplicate designs |
| `deas-node-context` | Discovery | A per chunk / B mandatory | deas-repo-audit; deas-inventory for A | Extract and preserve exact Figma node evidence before implementation |
| `deas-normalize-layout` | Discovery | A / B | deas-node-context | Translate messy Figma structures into semantic, responsive layout intent |
| `deas-tokens` | Tokens | A / B | deas-repo-audit; deas-node-context; deas-inventory in A | Map and normalize design tokens without duplicating the existing theme |
| `deas-components` | Components | A / B | deas-repo-audit; deas-tokens; deas-normalize-layout | Build a reuse-first component graph and implement missing reusable primitives |
| `deas-route-plan` | Layout/routing | A / B scoped | deas-inventory in A; deas-normalize-layout; deas-repo-audit | Map design screens to App Router routes, layouts and states |
| `deas-assets` | Assets | A / B | deas-node-context; deas-repo-audit | Acquire, optimize and reference actual design assets safely |
| `deas-interactions` | Interactivity | A / B | deas-route-plan; deas-components; deas-node-context | Turn design states and prototype intent into accessible application behavior |
| `deas-implement` | Layout/routing | A / B | deas-components; deas-tokens; deas-assets; deas-route-plan; deas-interactions plan | Compose production frontend from approved contracts and Figma node evidence |
| `deas-visual-qa` | QA | A / B | deas-implement; deas-node-context | Compare rendered output against the actual design and iterate to measurable parity |
| `deas-release-qa` | QA | A / B | deas-implement; deas-visual-qa | Gate release on accessibility, responsiveness, behavior, strict typing and performance |
| `deas-diff` | Maintenance | A / B | deas-repo-audit; previous manifest | Detect design changes and update only impacted code |

```mermaid
flowchart TD
 O[Orchestrate] --> R[Repo audit]
 R --> I[Inventory - A]
 R --> D[Exact node context - B]
 I --> D
 D --> N[Normalize layout]
 D --> T[Tokens]
 D --> X[Assets]
 N --> C[Components]
 T --> C
 N --> L[Route plan]
 C --> J[Interaction contract]
 L --> J
 J --> B[Implement]
 C --> B
 X --> B
 T --> B
 L --> B
 B --> V[Visual QA]
 V --> Q[Release QA]
 V -. repair .-> B
 Q --> M[Verified manifest]
 M --> U[Design diff on update]
 U --> D
```
Dependencies describe required evidence, not necessarily a full skill rerun. Route plan in B can be a fixture/integration note; interaction skill can produce N/A. Component and interaction implementation may interleave within approved contracts; use no circular prerequisites.
