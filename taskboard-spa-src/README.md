# Workboard — React + TypeScript Task Management SPA

A responsive single-page task and project management interface built as a frontend engineering case study for an internal team workspace.

**[Open the live demo](https://blvxx.github.io/E2E-Automation/taskboard-spa/)** · **[Open the source](https://github.com/blvxx/E2E-Automation/tree/main/taskboard-spa-src)**

## Product scope

Workboard demonstrates a small project-management workflow without a backend:

- Four workflow stages: Backlog, In progress, In review and Done.
- Create, edit, delete and advance tasks between workflow stages.
- Project, assignee, priority, due date and tags on each task.
- Combined search, project selection and priority filtering.
- Board and table/list views.
- Summary cards, per-project completion progress and urgent-task snapshot.
- Browser-local persistence with defensive JSON parsing.
- JSON export of the current workspace.
- Responsive layout, semantic controls, visible focus, modal Escape handling and a keyboard shortcut (Ctrl/Cmd + K) for search.

## Architecture

- **React** owns interactive UI state and component composition.
- **TypeScript** defines task, status, priority, form and filter contracts.
- `src/domain.ts` contains pure task operations, validation, selectors, summary calculations and storage parsing.
- `src/App.tsx` composes the workspace, board/list views and task editor.
- `src/domain.test.ts` covers domain behavior with **20 Vitest tests**.
- `e2e/workboard.spec.ts` covers **eight cross-browser scenarios**: initial render, task lifecycle, filters, persistence, corrupt storage recovery and mobile overflow.
- Vite builds a static bundle under `dist/`; GitHub Actions publishes the generated files to the sibling `taskboard-spa/` directory for GitHub Pages.

The task domain is deliberately separated from the UI so validation, transitions and filtering can be tested without a browser or network.

## Local development

Requirements: Node.js 22.12+ and npm.

```bash
npm ci
npm run dev
```

Quality checks:

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

## Verification

The GitHub Actions workflow runs strict TypeScript checks, **20 Vitest domain tests**, a production Vite build and **8 Playwright E2E scenarios** across Chromium, Firefox and WebKit (24 browser executions per full run). [View the latest Taskboard SPA workflow runs](https://github.com/blvxx/E2E-Automation/actions/workflows/taskboard-spa.yml). Each run publishes the actual Vitest and Playwright pass/fail counts independently in its job summary and uploads the HTML browser report and traces as workflow artifacts. On pushes to `main`, it publishes the generated static site to:

`https://blvxx.github.io/E2E-Automation/taskboard-spa/`

The demo is a static frontend only. It has no authentication, API, server-side database, collaboration, real notification service or permission model. Tasks are saved in the current browser's localStorage and should be treated as synthetic demo data. Do not enter real customer, employee or confidential business information.

## Product decisions and limitations

- A single browser profile is the source of truth; there is no cross-device or multi-user sync.
- Sample projects, team members and tasks are fictional.
- The JSON export is a convenience backup, not an encrypted or managed backup.
- Status moves are explicit UI actions; there is no drag-and-drop dependency.
- Authentication, role-based access, API persistence, audit history, real-time collaboration and server validation are intentionally outside this frontend-only case study.

## Maintainer

Artem Kalinin · [GitHub](https://github.com/blvxx)


## Data integrity and accessibility notes

- Persisted records are revalidated on load; malformed rows and duplicate IDs are discarded, and the saved collection is bounded to 1,000 tasks / 2 MB.
- Task titles, descriptions, project names, assignees, dates and tags are checked at the domain boundary rather than relying only on HTML form constraints.
- The task editor traps keyboard focus, closes with Escape, restores the invoking focus target, makes the background inert and prevents background scrolling while open.
- Date-only values are constructed from local calendar fields to avoid UTC date rollover near midnight.
