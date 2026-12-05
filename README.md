# E2E Automation — Playwright UI Regression & Workboard

> **Engineering context:** this browser automation lab is part of the [blvxx Independent Engineering project](https://blvxx.github.io/portfolio/). It connects to the [QA Engineering case study](https://blvxx.github.io/portfolio/case-studies.html#qa) and documents test design, accessibility and CI evidence.

[![Playwright](https://img.shields.io/badge/Playwright-UI%20Automation-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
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

Playwright currently contains **11 end-to-end scenarios**:

| Area | Coverage |
|---|---|
| Initial state | Empty state and footer visibility |
| Creation | Button, Enter and input reset |
| Validation | Empty and whitespace-only values |
| Completion | Checkbox state and active counter |
| Removal | Delete and clear-completed behavior |
| Persistence | State after page reload |
| Accessibility | Accessible names and semantic label interaction |
| Storage resilience | Recovery from malformed saved data |

The latest verified GitHub Actions run on **5 December 2026** completed successfully: [view successful CI run](https://github.com/blvxx/E2E-Automation/actions/runs/47463753546). This confirms the configured Playwright test job passed; the run link is the source of truth for the exact checks included.

## Manual QA evidence

The manual suite contains **20 planned cases** covering functional behavior, persistence, accessibility and corrupted storage.

On 23 November 2026, an isolated Chromium session recorded **20/20 planned cases passed**, plus **1 exploratory 320px mobile-overflow check passed**. Synthetic task data was cleared after execution.

- [Manual test design](docs/test-cases.md)
- [Test execution report and environment limitations](docs/test-execution-report.md)
- [Resolved accessibility bug reports](docs/sample-bug-reports.md)
- [Bug report template](docs/bug-report-template.md)

**Test environment note:** the container's browser policy blocked navigation to local files and localhost. The isolated Chromium harness loaded the current HTML/JavaScript behavior directly and used a localStorage-compatible shim for reinitialisation checks. Native browser localStorage reload is also covered by the repository's automated Playwright CI suite. The report distinguishes these environments.

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npx playwright install chromium
npm test
```

View the HTML report:

```bash
npm run test:report
```

## Tech stack

JavaScript · HTML · CSS · localStorage · Playwright · GitHub Actions

## Additional project: Workboard SPA

**[Live Workboard demo](https://blvxx.github.io/E2E-Automation/taskboard-spa/)** · **[Source and test design](./taskboard-spa-src/)**

A React + TypeScript task-management workspace used as a separate frontend/E2E case study.

- Four workflow stages with task create/edit/delete and status transitions.
- Project, assignee, priority, due-date and tag filters.
- Board and list views, browser-local persistence and JSON export.
- 12 Vitest domain tests and 6 Chromium Playwright browser scenarios.
- GitHub Actions type-checks, runs unit and browser tests, builds the production bundle and publishes the static demo under `/taskboard-spa/`.

The application is a frontend-only demo. It has no backend, authentication, cross-device sync or server-side storage; sample users and tasks are fictional.

## Project boundaries

This is an independent portfolio practice project, not a commercial client delivery. It demonstrates test design, accessibility improvements, browser automation and reporting; it is not presented as a production task-management service.
