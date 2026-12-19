# Copilot Instructions — E2E Automation

Read AGENTS.md before changing code. This repository contains two independent applications: the root Todo Test app and the React/TypeScript Workboard in taskboard-spa-src/. Keep their dependencies, lockfiles, runtime entry points and tests separate.

## Safety and architecture
- Never add a backend, authentication, analytics, real user records or remote persistence without an explicit product decision.
- Treat localStorage as hostile input: validate type, length, collection size and IDs.
- Render user-controlled task text using textContent/DOM APIs, never innerHTML.
- Keep Workboard domain validation in src/domain.ts rather than relying only on UI constraints.
- Keep the root server GET/HEAD-only and preserve path-traversal protections.
- Do not hand-edit taskboard-spa generated build output or commit dependency/build/test artifacts.

## Verification
- Root Todo: npm ci, npm run check, npm test; install Chromium/Firefox/WebKit before browser tests.
- Workboard: cd taskboard-spa-src, npm ci, npm run typecheck, npm test, npm run build, npm run test:e2e.
- Report which application was tested and actual counts from generated reports. A single-app test run is not whole-repository verification.
