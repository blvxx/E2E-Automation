# E2E Automation — project audit

**Audit date:** 2026-12-19  
**Reviewed baseline:** `main` at `8eb652a865e4fa4dee3caff30224ab2ba19a5e49`

## Current shape

This repository is a QA/front-end engineering evidence project with two separate apps:

1. **Todo Test** — static HTML/CSS/JavaScript with a local static server and Playwright regression tests.
2. **Workboard** — React + TypeScript SPA in `taskboard-spa-src/`, with its own Vite/Vitest setup and Playwright browser tests.

The apps have separate manifests, lockfiles, runtime entry points and test suites. Their generated artifacts are not source-of-truth files: the Workboard publication is generated from its verified build.

## Verified baseline

- **Todo:** 20 scenarios across Chromium, Firefox and WebKit — 60/60 browser executions passed in [Playwright run 50455283149](https://github.com/blvxx/E2E-Automation/actions/runs/50455283149).
- **Workboard domain:** 21/21 Vitest tests passed.
- **Workboard browser:** 10 scenarios across Chromium, Firefox and WebKit — 30/30 executions passed in [Taskboard SPA run 50455283104](https://github.com/blvxx/E2E-Automation/actions/runs/50455283104).
- **CI summary formatter:** 5/5 Node built-in unit tests passed in both test workflows.
- **Publication:** Workboard verification and the Pages deployment completed successfully; see [Pages run 50455281470](https://github.com/blvxx/E2E-Automation/actions/runs/50455281470).
- **Artifacts:** Todo and Workboard test reports were uploaded by their respective successful workflows, including JSON results and HTML reports/traces.

The counts above describe those exact workflow runs, not a promise that every future run will have the same total.

## Strengths

- Clear boundary between root Todo and Workboard toolchains.
- Cross-browser regression for both apps, with Workboard domain logic tested separately from UI behavior.
- Committed lockfiles and clean-install CI for each application.
- Generated JSON reports feed the GitHub Actions summaries; counts are not hard-coded into a script.
- HTML reports and traces are uploaded as artifacts rather than committed to the repository.
- Safety boundaries are explicit: demo data is synthetic, input is rendered as text, localStorage is treated as untrusted, and no backend/auth/sync is implied.
- The verification workflow is read-only; publication is separated and gated on successful verification.

## Gaps and risks

1. **Manual coverage:** automated Playwright runs do not establish physical-device compatibility or full WCAG conformance. Keyboard-only and assistive-technology evidence needs a documented manual run.
2. **Accessibility depth:** semantic controls, accessible names and focus management exist, but focus order, reduced motion and screen-reader behavior can be tested more systematically.
3. **Storage boundaries:** malformed storage and capacity cases exist; expand quota/export/import boundaries where coverage is incomplete.
4. **Failure-state evidence:** startup failure, missing assets and unavailable browser storage should remain explicit, tested outcomes.
5. **Maintenance drift:** browser revisions and documented counts can age. Keep evidence linked to exact workflow runs and update counts only from generated reports.

## Scope constraints

- Workboard is a static frontend-only portfolio demo. It has no production backend, authentication, server-side storage, real-time collaboration or cross-device sync.
- Sample users/projects/tasks are synthetic; do not use real customer or employee data.
- Browser emulation is not a substitute for testing on physical phones, tablets or assistive technology.
- Keep root Todo and Workboard dependencies separate. Do not add accounts, analytics, remote persistence or a backend without a separate product/security decision.

## Priority

Stabilize independent test pipelines and result reporting first (now completed on the reviewed baseline). Next, deepen keyboard/accessibility and failure-state evidence, then validate GitHub Pages links/assets and document browser-version policy. Add mobile or visual regression projects only when a specific acceptance need justifies them.
