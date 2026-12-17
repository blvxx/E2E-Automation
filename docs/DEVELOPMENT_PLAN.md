# E2E Automation — development plan

**Plan date:** 2026-12-17

## P0 — keep the two test surfaces deterministic

- [ ] Document root and Workboard install/test commands separately.
- [ ] Verify both lockfiles are committed and clean-install CI succeeds.
- [ ] Add a CI summary that reports Todo and Workboard counts independently.
- [ ] Ensure generated traces, videos and reports are artifacts, not committed files.

## P1 — improve quality evidence

- [ ] Add keyboard-only scenarios for the core workflows in both apps.
- [ ] Add focus visibility/order and reduced-motion checks.
- [ ] Add storage quota, malformed JSON and export/import boundary cases.
- [ ] Add explicit error-state tests for failed local server startup and missing assets.
- [ ] Keep manual test charters with browser/OS/version and observed result.

## P2 — maintainability

- [ ] Add a small shared test-data convention without merging the apps' runtime code.
- [ ] Add link/asset checks for GitHub Pages routes and Workboard subpath hosting.
- [ ] Pin browser versions or document the Playwright browser revision used by CI.

## P3 — optional expansion

- [ ] Add mobile viewport projects only when a clear user journey benefits.
- [ ] Add visual regression only for stable, high-value components and deterministic fonts/assets.
- [ ] Do not add a backend, accounts or remote sync just to make the demos look larger.

**Definition of done:** both apps install independently, CI runs the right suite, manual/automated evidence is distinguished, and published counts match current successful runs.
