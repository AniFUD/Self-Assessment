# Orchestration playbooks

## Mode A: Bulk

| Step | Skills | Persisted state / exit gate |
|---|---|---|
| A0 | orchestrate → repo-audit | scope, design source, repo baseline, component index |
| A1 | inventory | coverage and duplicate candidates; **H1** approve exclusions, canonical candidates and unknown scope |
| A2 | node-context for unique components, representative screens and value-bearing subtrees → normalize-layout → tokens | observed token coverage, exception proposals, layout intent; no completeness claim from sample |
| A3 | components (plan) + route-plan + interactions (plan) | dependency DAG, state matrix, routes, typed contract proposals; **H2** approve token/architecture/route/permission changes |
| A4 | assets + components (build shared foundations) + implement pilot → visual-qa → release-qa | canonical component registry; **H3** approve representative desktop/mobile and accessibility tradeoffs; freeze shared contracts |
| A5 | per ready chunk: exact node-context → normalize-layout → tokens mapping → components reuse → route/state plan → assets + interactions + implement → visual-qa + release-qa | per-frame/component status, screenshot metrics, task-local handoff; approval only for new blockers or deviations |
| A6 | orchestrate + release-qa | integrated production build, cross-route regression, manifest reconciliation; **H4** approve unresolved deviations or block release |
| A7 | diff for later revisions | prior verified baseline retained; incremental cycle |

Schedule shared foundations before consuming pages. Example: shell + primitives → queue table and filters → ticket detail → incident management; independent screens parallel only with disjoint owned paths. After each chunk validate registry, artifact evidence and current git state. If a new shared token is needed, queue proposal for coordinator, pause affected tasks only. Do not reuse another agent's context window as the sole state store. A new session reads manifest, task handoff, decisions and specific evidence only. Pilot must include at least one complex interactive state and one responsive case, not only an easy static screen.

## Mode B: 1:1

| Step | Skills | Persisted state / exit gate |
|---|---|---|
| B0 | orchestrate → repo-audit | exact node, target component/route, repository conventions, reference viewport |
| B1 | node-context | observed properties, Figma export, Code Connect mapping; **H1** if exact source or native reference inaccessible |
| B2 | normalize-layout → tokens → components (scoped) → route-plan (integration only) | exact matches, exceptions, responsive rules, component contract; **H2** only for material conflict/ambiguous workflow |
| B3 | assets + interactions → implement | isolated patch; no unrelated route/token redesign |
| B4 | visual-qa | production screenshot, pixel and geometry checks; repair loop up to 3 attempts then ask for explicit acceptance of remaining differences |
| B5 | release-qa → orchestrate | targeted and reverse-consumer tests; **H3** review reference/actual/diff and any deviations; verified manifest |

When an approved review UI exists, capture it with identical fixtures, viewport and state, then compare three-way: Figma vs review, Figma vs production, review vs production. If review differs from Figma, escalate rather than silently follow it. Use same canonical presentational components for review and production where feasible; preserve production data/role/auth integrations. No production-only CSS patches merely to hide differences.

## Resume checklist
Read current manifest, git status, source hash, approved decisions, task dependencies, ownership and failed checks. If inputs changed, mark affected work stale and invoke diff. Re-run only necessary skills. At every checkpoint record approval or blocked status; do not claim human approval. For safe reversible steps continue independent work while awaiting clarification. No mandatory human checkpoint for trivial implementation detail beyond agreed policy.
