# E2E Automation — development plan

**Plan date:** 2026-12-19  
**Baseline:** `main` at `8eb652a865e4fa4dee3caff30224ab2ba19a5e49`

## P0 — keep both test surfaces deterministic

- [x] Document root Todo and Workboard install/test commands separately.
- [x] Keep each app's own package manifest and lockfile; clean-install CI passes.
- [x] Publish independent Todo and Workboard test counts from generated Playwright/Vitest JSON.
- [x] Upload HTML/JSON reports and traces as workflow artifacts, without committing generated output.
- [x] Cover the shared summary formatter with Node built-in tests.

**Current evidence:** Todo Playwright 60/60 browser executions; Workboard 21/21 Vitest tests and 30/30 Playwright executions; summary formatter 5/5. See [Todo workflow](https://github.com/blvxx/E2E-Automation/actions/runs/50455283149), [Workboard workflow](https://github.com/blvxx/E2E-Automation/actions/runs/50455283104), and [Pages deployment](https://github.com/blvxx/E2E-Automation/actions/runs/50455281470).

## P1 — deepen quality evidence

- [ ] Add a keyboard-only scenario charter for core journeys in both applications and record an actual manual run with browser, OS and version.
- [ ] Extend automated checks for focus order/visibility and reduced-motion behavior where the UI exposes motion.
- [ ] Add storage quota, malformed JSON and export boundary cases where they are not already covered.
- [ ] Add explicit error-state tests for local server startup failure, missing static assets and unavailable browser storage.
- [ ] Keep manual test charters with exact browser/OS/version, steps, result and limitations; do not infer physical-device support from Playwright desktop emulation.

## P2 — maintainability and deployment

- [ ] Add link and asset validation for GitHub Pages routes and the Workboard subpath.
- [ ] Pin/document the Playwright browser revision used by the CI runner and keep update cadence deliberate.
- [ ] Keep generated reports, traces and bundles as workflow artifacts; never commit temporary test outputs.
- [ ] Revisit workflow caching only when it measurably reduces runtime without making lockfile validation less reliable.

## P3 — optional expansion

- [ ] Add a mobile viewport project only for a defined journey and explicit acceptance criteria.
- [ ] Add visual regression only for stable, high-value components with deterministic fonts/assets.
- [ ] Do not add a backend, accounts, remote persistence or sync just to make the demos look larger.

## Definition of done

Both apps install independently, CI runs the right suite, manual and automated evidence are distinguished, reports show actual generated counts, and documentation links to the exact successful workflow runs. The repository remains two frontend-only case studies; broader accessibility/device claims require separate evidence.
