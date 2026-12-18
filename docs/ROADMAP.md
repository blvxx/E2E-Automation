# Repository audit and roadmap

Last reviewed: 18 December 2026.

## Current state

E2E-Automation is one of the more mature portfolio repositories: it contains two runnable applications, a manual test portfolio, browser automation across three engines and separate verification/publishing workflows.

### Strengths

- Clear distinction between the root Todo test app and the Workboard SPA.
- The root Todo app uses DOM construction and textContent for task content, includes localStorage validation and has broad keyboard/accessibility coverage.
- The local static server restricts methods, rejects path traversal, sets MIME types and sends `nosniff`.
- Workboard has a pure TypeScript domain layer, 21 unit tests, 10 E2E scenarios, storage bounds, quota-failure recovery messaging and modal keyboard/focus behavior.
- Workboard verification and Pages publication are separate jobs; the publish step consumes the verified artifact.
- Root documentation includes manual cases, execution evidence, sample bug reports and a template.

## Fixed in this pass

- Workboard now rejects impossible calendar dates in creation timestamps; checking only `Date.parse` was insufficient because some impossible dates are normalized by JavaScript.
- Workboard creation now enforces the same 1,000-task ceiling as its persisted-data parser, preventing users from creating a collection that disappears on reload.
- Added domain and browser regression coverage for both cases.
- Added a browser regression for storage-quota failure: the editor remains usable, the user is warned that changes are not persisted, and reload restores the saved seed data.
- Added an encoded path-traversal test for the root static server.
- Added a root JavaScript syntax-check command and CI step.
- Added repository and nested Workboard agent instructions plus architecture and roadmap documentation.

## Prioritized roadmap

### P1 — Reliability and test design

- [x] Add a real browser test for Workboard storage-quota failures and verify that the UI remains usable while clearly warning about non-persistent changes.
- Test export content for the root Todo app, not only the download filename (Workboard already verifies JSON content).
- Add API-like contract tests for static server MIME handling and malformed URL encoding.
- Consider deterministic time fixtures for date-sensitive Workboard UI tests.

### P2 — Accessibility and cross-browser quality

- Add automated accessibility checks with an agreed scope and documented false-positive handling.
- Add keyboard-only scenarios for root Todo deletion and clear-completed actions.
- Verify Workboard dialog focus behavior in Firefox and WebKit as part of the existing matrix; keep browser-specific findings in bug reports.
- Review reduced-motion behavior for animation and focus transitions.

### P3 — Portfolio and maintenance

- Keep manual QA evidence dated and reproducible, with browser versions and exact environment limitations.
- Keep test-count badges and README statements tied to actual test declarations/CI runs.
- Add a simple dependency-update policy and review Dependabot/Renovate configuration.
- Review the published Workboard snapshot only through the artifact-based workflow; do not hand-edit minified bundles.

## Non-goals

- A real multi-user collaboration product.
- Backend services, authentication, team permissions or real notification delivery.
- Production claims based solely on a portfolio/demo environment.

## Definition of done

Every fix has a reproducible test, both apps remain independent, CI verification remains read-only, publishing consumes only a verified artifact, and README/documentation accurately describes test coverage and limitations.
