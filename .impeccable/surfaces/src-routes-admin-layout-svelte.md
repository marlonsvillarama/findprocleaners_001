---
version: 1
slug: "src-routes-admin-layout-svelte"
primary_target: "src/routes/admin/+layout.svelte"
related_targets: ["src/routes/admin"]
---

# CRM (/admin)

Scope: internal CRM prototype, Operate mode. Users: FindProCleaners team at a desk, daily triage. Task: clear new and overdue leads, moderate reviews, keep listings complete, manage plans and sponsored slots. Sample data only; no writes, no auth yet. Product truth: PRODUCT.md, CRM-BRIEF.md.

## Direction contract

seed: none (pinned)

Pinned by CRM-BRIEF.md:
- World, §9: "Same family as the public site: the same tokens (teal, navy, slate, cloud, mist), type and shared components (the dropdown and list styles in `src/lib/components/search/`), in a calmer, denser version."
- First screen, §5.1: "The first screen. A short list of what needs action, not a wall of charts."
- Structure, §9: app shell, left nav, list plus side panel, keyboard triage, one primary action per screen.

THESIS: The queue is the product. Every screen answers "what needs me now" and lets the team clear it without losing their place.

FIRST VIEWPORT: Today is a ranked action list in plain words with counts (new leads, overdue leads, reviews to check, slots ending); each row opens its filtered queue. A small week strip of totals; no charts.

SIGNATURE INTERACTION: List plus side-panel triage. Arrow keys move rows, Enter opens, number keys set status, the next item loads after a change, ?lead= in the URL.

WORLD: The public site's tokens (navy, slate, teal, cloud, mist, Plus Jakarta Sans) in a calmer, denser register: cloud ground, white work surfaces, teal only for actions, status as word plus tint, 14-15px tabular tables.

REACH: Same components as the public site (dropdowns, list styles, stars, provider card preview); the phase 2 cleaner portal reuses this shell with larger touch targets.

RISK: Dense tables can turn into a spreadsheet; keep hierarchy through one primary action per screen and generous row height.
