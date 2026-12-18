# E2E Automation — architecture and test topology

## Repository map

This repository packages two distinct browser-testing projects and their evidence.

### 1. Todo Test QA lab (repository root)

- Static UI: `index.html`, `style.css`
- Browser behavior: `script.js`
- Static test server: `scripts/serve.mjs`
- Browser regression: `tests/todo.spec.js`
- Playwright config: `playwright.config.js`

The application is intentionally small. Tasks are rendered through DOM nodes and `textContent`; storage parsing validates malformed values and caps collection size. The test server serves files only from the repository root, allows only GET/HEAD, uses a fixed content-type map and rejects path traversal.

The root Playwright project runs the same scenarios in Chromium, Firefox and WebKit. The server is started by Playwright on port 4173.

### 2. Workboard SPA (`taskboard-spa-src/`)

- React/TypeScript UI: `src/App.tsx`
- Pure task domain: `src/domain.ts`
- Unit tests: `src/domain.test.ts`
- Browser journeys: `e2e/workboard.spec.ts`
- Vite build: `vite.config.ts`

Domain validation is shared by create/update and localStorage parsing. Parsing drops malformed records, rejects oversized collections, strips unknown fields and filters duplicate IDs. The browser app persists locally and exports JSON on user action.

The Vite base path is `/E2E-Automation/taskboard-spa/`. Playwright preview serves the built output at that same path. CI verifies the code and tests before uploading the bundle as an artifact.

## CI topology

- `.github/workflows/playwright.yml`: root Todo checks and three-engine browser regression.
- `.github/workflows/taskboard-spa.yml`: Workboard typecheck, domain tests, production build and three-engine browser tests.
- A separate publish job downloads only the verified build artifact and writes the generated bundle to `taskboard-spa/` on main. The verify job is read-only and pull requests do not publish.

## Test evidence

The root test suite contains 20 scenarios after the current path-traversal regression addition. With three browser projects this is 60 executions per full run.

Workboard contains 21 domain tests and 10 E2E scenarios after the current validation, task-capacity and storage-quota regression additions. The browser suite represents 30 executions across three engines.

Manual QA evidence is documented separately under `docs/`. Always distinguish manual exploratory evidence from automated CI results.
