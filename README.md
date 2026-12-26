# Dashboard Core 1.0.0 — INF-2

A dependency-free, opt-in shared library for Max's MySpace ecosystem. Compatible with plain HTML/CSS/JavaScript, standalone GitHub Pages paths and modern browsers. It deliberately does not replace existing app state, storage, styling, sync or routing.

## Installation (new repository)
1. Create a new GitHub repository named `dashboard-core`. Extract this archive and upload the **contents of the dashboard-core folder**, including hidden .github files, into its root. Do not overwrite dashboard, Stubs or Money Map.
2. In a local checkout run `npm run check`, `npm test`, and `npm run pack:vendor` (Node 22+; no npm install required). Optional schema parity checks: install Python jsonschema 4.x and run `python tests/check_contracts.py`. GitHub Actions runs both.
3. After review, tag this repository `v1.0.0`. The included `dist/dashboard-core-1.0.0/` is generated, pinned and ready to copy to a consuming app's `vendor/dashboard-core-1.0.0/` folder. Never load a floating core version. Do not integrate existing apps until their designated batch.
4. Optional demo: locally run `python -m http.server 8000` at the repo root and open `http://localhost:8000/demo/`. On GitHub Pages (if enabled) use `/dashboard-core/demo/`. No network requests, tokens or storage writes from demo.
 
## Contents
- `css/`: scoped design tokens, button/toolbar/chip/menu/dialog/sheet/toast/accordion/skeleton styles, reduced-motion and .97 feedback.
- `js/ui/`: motion, origin-aware action menu, native dialog focus handling, toast/undo.
- `js/storage/`: namespaced small preference store, explicit failures, compare-before-write and Web Lock helper.
- `js/sync/`: bounded JSON transport and retry delay math; does not implement a sync engine.
- `js/backup/`: caller-selected export and validated import preview, no writes.
- `js/platform/` and `js/widgets/`: v1 validators, URL resolution, viewer message checks, opt-in local summaries.
- `schemas/`, `examples/`, `STANDARDS.md`, `AGENTS.md`: retained INF-1 contracts.
- `tests/`, `demo/`: regression tests and manual visual check.
- `API.md`: usage and integration rules. `CHANGELOG.md`: changes/limitations.

## Scope
INF-2 core is independent: not a deployed registry, widget renderer, full iframe handshake, cloud service, PWA builder or replacement sync engine. Implement those where appropriate during INF-3/4/5. No changes to existing source archives or user data. This version builds on patterns inspected in Stubs (origin motion, sheet focus, controls), MySpace (small summaries, helper utilities), Money Map (locks and defensive persistence), with app coupling removed.

The core has no automatic DOM listeners or storage operations at import; each component is explicitly bound. Scoped style tokens can be customised per app so Stubs retains its violet identity. Modern browser support is required for modules/dialog; animate and popover degrade to no scripted animation/fixed menu (mount fallback menus in an unclipped, untransformed container).
