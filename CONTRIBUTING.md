# Contributing

This repository contains two independent applications. Work on one at a time and preserve their separate package manifests, lockfiles, commands and CI workflows.

1. Read AGENTS.md and the relevant application README first.
2. For the root Todo app, use the root package-lock.json and root Playwright suite.
3. For Workboard, work under taskboard-spa-src/ and use its package-lock.json and scripts.
4. Add a regression test for behavior or security-sensitive changes.
5. Update README test counts and evidence only from actual test reports.
6. Do not commit node_modules, dist, taskboard-spa generated output, Playwright reports, traces or test-results.
7. Keep demo data fictional and remove secrets or personal data from logs and screenshots.
