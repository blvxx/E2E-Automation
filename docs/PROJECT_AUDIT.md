# E2E Automation — project audit

**Audit date:** 2026-12-17

## Current shape

A QA evidence repository with two separate apps: the vanilla JS Todo Test app and a React/TypeScript Workboard SPA. Root Playwright runs a Chromium/Firefox/WebKit matrix; Workboard has separate domain and browser coverage. The README documents 57 Todo browser executions and 24 Workboard browser executions in the referenced runs.

## Strengths

- Clear distinction between the two applications and their evidence.
- Cross-browser browser automation, domain tests, accessibility checks and local persistence cases.
- Committed npm lockfile and CI pipeline, with reporting artifacts.
- Explicit separation of manual test evidence from automated CI evidence.
- Security-oriented cases include safe text rendering, bounded storage and malformed stored data.

## Gaps and risks

1. **Two app toolchains:** root and Workboard must remain independently installable and testable.
2. **Evidence freshness:** README test counts and reports can become stale; update only from a named CI run.
3. **Accessibility depth:** existing semantic/keyboard checks can be extended with a repeatable manual keyboard and screen-reader checklist.
4. **Failure diagnostics:** browser traces/screenshots should be retained for failures without committing generated reports.
5. **Coverage limits:** automated Playwright scenarios do not prove broad device compatibility or full WCAG conformance.

## Priority

Keep the root cross-browser suite stable, make Workboard verification self-contained, and improve accessibility/reliability evidence before adding another demo application.
