# AGENTS.md — E2E Automation

## First reads
Read `README.md`, `docs/test-cases.md`, `docs/test-execution-report.md`, `playwright.config.js`, `package.json` and the relevant test files before changing behavior. For the Workboard, read its own README, package manifest and source under `taskboard-spa-src/`.

## Scope and structure
This repository contains two distinct frontend examples:
- Root Todo Test app: static HTML/CSS/JavaScript with 19 Playwright scenarios across Chromium, Firefox and WebKit.
- Workboard SPA: separate React + TypeScript application, with its own Vitest domain tests and Playwright browser tests.

Do not mix test counts, setup instructions, application code or reports between the two applications. Preserve relative paths used by GitHub Pages and the static server.

## Commands
Root Todo app (Node.js 22.12+):
```bash
npm ci
npx playwright install chromium firefox webkit
npm test
npm run test:report
```
For Workboard, use the package/lockfile and commands documented inside its own source/demo folder. Do not assume root dependencies apply to it.

## Test principles
- Cover user-observable behavior, validation, persistence, browser storage corruption, accessibility and HTTP semantics.
- Prefer stable role/label/locator selectors; avoid brittle styling selectors.
- Use isolated storage and deterministic fixtures. Clear test data after manual evidence collection.
- Add a failing regression before changing a confirmed defect.
- Preserve the distinction between automated browser runs and manual exploratory checks.
- Do not claim physical browser/device coverage unless the relevant browser/device execution actually ran.

## Safety and evidence
- Render user input as text, never as trusted HTML.
- Preserve localStorage recovery and size/count bounds.
- Do not add analytics, remote persistence or tracking without explicit product scope.
- Update execution reports only with exact environment, browser versions, results and limitations.
- No production backend or task-management service is implied by these portfolio demos.
