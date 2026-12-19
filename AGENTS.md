# AGENTS.md — E2E Automation

## Repository purpose

This repository contains two independent QA/frontend case studies:
1. The root Todo Test app and its Playwright regression suite.
2. The React + TypeScript Workboard SPA in `taskboard-spa-src/`.

Treat them as separate applications with separate package manifests, lockfiles, runtime entry points and test commands. Do not mix their dependencies.

## Source of truth

### Root Todo Test QA lab
- Browser application: `index.html`, `script.js`, `style.css`
- Local HTTP server: `scripts/serve.mjs`
- Playwright tests/config: `tests/`, `playwright.config.js`
- Dependency lock: root `package-lock.json`

### Workboard SPA
- React application: `taskboard-spa-src/src/App.tsx`
- Domain model: `taskboard-spa-src/src/domain.ts`
- Domain tests: `taskboard-spa-src/src/domain.test.ts`
- Browser tests/config: `taskboard-spa-src/e2e/`, `taskboard-spa-src/playwright.config.ts`
- Build config: `taskboard-spa-src/vite.config.ts`
- Dependency lock: `taskboard-spa-src/package-lock.json`

### Documentation and generated output
- Manual test design and evidence: `docs/`
- Workboard product notes: `taskboard-spa-src/README.md`
- `taskboard-spa/` is generated static output from the Workboard verification workflow. Do not hand-edit its hashed assets or treat it as source code.

## Mandatory development rules

1. Preserve the separation between the root Todo project and Workboard.
2. Use each package's own lockfile and run `npm ci`; do not install dependencies at the repository root for the Workboard app.
3. Never commit `node_modules`, `dist/`, `playwright-report/`, `test-results/` or temporary test data.
4. Keep both apps frontend-only. Do not add a backend, auth system, real user data, analytics or remote persistence without an explicit product decision.
5. The root Todo app must continue to render user task text with `textContent` / DOM APIs, never executable HTML.
6. Treat localStorage as untrusted input. Validate shape, types, lengths, collection bounds and duplicate IDs.
7. Keep Workboard's task validation in `src/domain.ts`; UI constraints alone are not sufficient.
8. Keep browser-local persistence and clearly document that data is profile/origin scoped and not synchronized.
9. Do not enter real customer/employee data in demo apps; sample projects and people are fictional.
10. Keep the local static server restricted to GET and HEAD and preserve its path traversal guard.

## Test and verification commands

### Root Todo app

```bash
npm ci
npm run check
npm test
npx playwright install chromium firefox webkit
```

The root Playwright suite runs three browser projects. A full green run should have 20 scenarios × 3 engines after the current regression additions. CI publishes its actual Playwright JSON counts to the Todo job summary.

### Workboard SPA

```bash
cd taskboard-spa-src
npm ci
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

Workboard's verification job type-checks, runs domain tests, builds the static bundle and runs its browser suite. JSON output for the 21 Vitest tests and 10 E2E scenarios is published separately in the Workboard job summary. The publish job only runs on pushes to main after verification succeeds.

## Changes requiring tests

- Add a browser regression test for new user-visible behavior and security-sensitive rendering.
- Add a domain test for validation, date, filtering, transition or persistence rules.
- Add a server-level test for HTTP behavior and path handling.
- Keep README scenario/test counts synchronized with actual test declarations and CI matrix.
- CI summaries must read the generated Playwright/Vitest JSON reports, report each application separately, and never rely on hard-coded test totals. Keep the summary formatter covered by its Node built-in test suite.
- Do not claim a browser is supported unless its Playwright project is included in CI.

## CI and release boundaries

- Root `.github/workflows/playwright.yml` verifies the Todo app.
- `.github/workflows/taskboard-spa.yml` verifies Workboard and publishes its build only after verification, on main.
- Keep verification jobs read-only. Keep write permission limited to the publication job.
- Never let pull requests publish to the Pages directory.
- The committed `taskboard-spa/` path is a generated snapshot; update it only through the verified publish flow.

## Review checklist

- [ ] Correct package/lockfile was used.
- [ ] Domain validation covers malformed and boundary values.
- [ ] Browser tests cover the user-facing result.
- [ ] localStorage data is treated as untrusted.
- [ ] Keyboard behavior, semantic labels and visible focus are preserved.
- [ ] Root server remains GET/HEAD-only and traversal-safe.
- [ ] README test counts and evidence remain accurate.
- [ ] Generated build output and test artifacts are not hand-edited.
