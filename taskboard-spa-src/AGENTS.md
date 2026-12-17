# AGENTS.md — Workboard SPA

## Scope

These instructions apply to files under `taskboard-spa-src/`. The root `AGENTS.md` governs the Todo Test app and repository-wide CI boundaries.

## Architecture

- `src/domain.ts` owns task types, validation, transitions, filters, summaries and persisted-data parsing.
- `src/App.tsx` owns React UI state, rendering, localStorage effects, dialogs and export.
- `src/domain.test.ts` owns deterministic unit tests.
- `e2e/workboard.spec.ts` owns browser-level user journeys.
- `vite.config.ts` owns the GitHub Pages base path and Vitest config.

## Data invariants

1. The app is a synthetic frontend demo, not a production team system.
2. Do not add authentication, API calls, server persistence, analytics or external collaboration.
3. Keep all demo data fictional.
4. Keep data local to the current browser origin and clearly explain that it is not synchronized or encrypted.
5. Validate every stored or user-created task through the domain model. Never rely only on HTML input constraints.
6. Enforce `MAX_TASKS` at the UI boundary before allowing creation. The parser also rejects oversized stored collections; do not make those limits inconsistent.
7. Keep task IDs unique and bounded.
8. Validate real calendar dates, not only whether `Date.parse` returns a number; JavaScript can normalize impossible calendar dates.
9. Preserve unknown-field stripping, duplicate-ID filtering and storage-size limits in `parseTasks`.
10. Render user-controlled strings with normal React text interpolation. Do not add `dangerouslySetInnerHTML`.

## Accessibility

- Preserve semantic controls and accessible names.
- Keep the task dialog modal: background inert, focus contained, Escape closes, prior focus restored, background scroll restored.
- Keep keyboard shortcut Ctrl/Cmd+K for search.
- Preserve visible focus and mobile overflow constraints.

## Tests

Run from this directory:

```bash
npm ci
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

Add domain tests for invalid values/boundaries and Playwright tests for interactions users can observe. Keep README counts in sync with actual test declarations and the three-browser CI matrix.

## Publishing

- Build output goes to `dist/`.
- Vite base path is `/E2E-Automation/taskboard-spa/`.
- GitHub Actions uploads the verified `dist/` artifact and publishes it to the sibling repository folder `taskboard-spa/`.
- Never hand-edit the published hashed bundle. Do not grant write permissions to the verify job.

## Review checklist

- [ ] Task creation cannot exceed `MAX_TASKS`.
- [ ] Date validation rejects impossible dates.
- [ ] Import/persisted-data parsing remains defensive.
- [ ] All domain tests and browser tests pass.
- [ ] Modal keyboard and focus behavior remain correct.
- [ ] No server/API dependency was added.
- [ ] Build path and publishing workflow remain aligned.
