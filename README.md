# E2E Automation — Playwright UI Regression & Workboard

> **Engineering context:** this browser automation lab is part of the [blvxx Independent Engineering project](https://blvxx.github.io/portfolio/). It connects to the [QA Engineering case study](https://blvxx.github.io/portfolio/case-studies.html#qa) and documents test design, accessibility and CI evidence.

[![Playwright](https://img.shields.io/badge/Playwright-UI%20Automation-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/) [![Cross-browser CI](https://github.com/blvxx/E2E-Automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/blvxx/E2E-Automation/actions/workflows/playwright.yml)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

A collection of browser-testing evidence and runnable demos: the Todo Test application with Playwright regression coverage, plus the React + TypeScript Workboard SPA with Vitest domain tests and browser scenarios. The repository includes application code, manual test design, execution reports, accessibility examples and GitHub Actions quality gates.

<!-- PROFILE_CARD_START -->
<!-- Approved original 400x400 visual card. Add at assets/profile-card.webp without cropping or resizing. -->
<!-- PROFILE_CARD_END -->

**[Live application](https://blvxx.github.io/E2E-Automation/)** · **[Latest CI runs](https://github.com/blvxx/E2E-Automation/actions)** · **[Test execution report](docs/test-execution-report.md)**

## Application behavior

- Add tasks with the button or Enter.
- Ignore empty and whitespace-only input.
- Mark tasks complete and update the active counter.
- Delete individual tasks and clear completed items.
- Persist task state through browser `localStorage`.
- Recover safely from malformed stored JSON.
- Use native checkbox/label interaction and accessible names for icon-only controls.
- Adapt to narrow mobile viewports and retain visible keyboard focus.

## Automated coverage

The Todo application has **19 Playwright scenarios**, executed in Chromium, Firefox and WebKit (**57 browser executions per full run**).

| Area | Coverage |
|---|---|
| Initial state | Empty state and footer visibility |
| Creation | Button, Enter and input reset |
| Validation | Empty and whitespace-only values |
| Completion | Checkbox state and active counter |
| Removal | Delete and clear-completed behavior |
| Persistence | State after page reload |
| Accessibility | Accessible names and semantic label interaction |
| Storage resilience | Recovery from malformed saved data; real browser reload persistence |
| Security and HTTP behavior | User content is rendered as text; unsupported methods and missing assets receive controlled responses |
| Keyboard and accessibility | Landmarks, accessible names, label interaction and focus retention after list updates |
| Storage bounds | Normalize invalid entries; cap task count and stored payload size |
| HTTP semantics | GET, HEAD and unsupported method handling |

The latest verified cross-browser GitHub Actions run on **17 December 2026** completed successfully: **57/57 browser executions passed** across Chromium, Firefox and WebKit. [View the latest cross-browser CI runs](https://github.com/blvxx/E2E-Automation/actions/workflows/playwright.yml).

## Manual QA evidence

The manual suite contains **20 planned cases** covering functional behavior, persistence, accessibility and corrupted storage.

On 23 November 2026, an isolated Chromium session recorded **20/20 planned cases passed**, plus **1 exploratory 320px mobile-overflow check passed**. Synthetic task data was cleared after execution.

- [Manual test design](docs/test-cases.md)
- [Test execution report and environment limitations](docs/test-execution-report.md)
- [Resolved accessibility bug reports](docs/sample-bug-reports.md)
- [Bug report template](docs/bug-report-template.md)

**Test environment note:** the container's browser policy blocked navigation to local files and localhost. The isolated Chromium harness loaded the current HTML/JavaScript behavior directly and used a localStorage-compatible shim for reinitialisation checks. Native browser localStorage reload is also covered by the repository's automated Playwright CI suite. The report distinguishes these environments.

## Run locally

Requirements: Node.js 22.12.0 or newer and npm. The two apps have separate dependency graphs and must be installed from their own directories.

### Todo Test app (repository root)

```bash
npm ci
npx playwright install chromium firefox webkit
npm test
npm run test:report
```

### Workboard SPA

```bash
cd taskboard-spa-src
npm ci
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
npx playwright show-report
```

Each workflow writes a separate Markdown summary with the actual browser-execution counts and retains the Playwright HTML report / traces as CI artifacts. Generated reports are ignored by Git and must not be committed.

## Tech stack

JavaScript · HTML · CSS · localStorage · Playwright · GitHub Actions

## Additional project: Workboard SPA

**[Live Workboard demo](https://blvxx.github.io/E2E-Automation/taskboard-spa/)** · **[Source and test design](./taskboard-spa-src/)**

A React + TypeScript task-management workspace used as a separate frontend/E2E case study.

- Four workflow stages with task create/edit/delete and status transitions.
- Project, assignee, priority, due-date and tag filters.
- Board and list views, browser-local persistence and JSON export.
- 20 Vitest domain tests and 8 Playwright browser scenarios, configured for Chromium, Firefox and WebKit (24 browser executions per full run).
- GitHub Actions uses the committed npm lockfile, type-checks the code, runs domain and cross-browser regression, builds the static bundle and publishes it under `/taskboard-spa/`. The read-only verification job is separated from the write-enabled publishing job.

The application is a frontend-only demo. It has no backend, authentication, cross-device sync or server-side storage; sample users and tasks are fictional.

## Project boundaries

This is an independent portfolio practice project, not a commercial client delivery. It demonstrates test design, accessibility improvements, browser automation and reporting; it is not presented as a production task-management service.


## Repository layout

- `tests/` and `scripts/`: Todo browser regression suite and local static server.
- `taskboard-spa-src/src/domain.ts`: validated task model and pure domain operations.
- `taskboard-spa-src/src/App.tsx`: Workboard React UI and browser-local persistence.
- `taskboard-spa-src/src/domain.test.ts`: deterministic unit tests.
- `taskboard-spa-src/e2e/`: browser-level Workboard regression scenarios.
- `docs/`: manual test design, execution evidence and defect examples.

Install and run each test target independently; see [Workboard instructions](taskboard-spa-src/README.md) for the SPA-specific workflow.
