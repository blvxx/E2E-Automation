import assert from "node:assert/strict";
import test from "node:test";
import {
  renderJobSummary,
  summarizePlaywright,
  summarizeVitest,
} from "./ci-summary-lib.mjs";

test("normalizes Playwright execution counts and duration", () => {
  assert.deepEqual(
    summarizePlaywright({
      stats: {
        expected: 27,
        unexpected: 2,
        flaky: 1,
        skipped: 3,
        duration: 12_345,
      },
    }),
    {
      passed: 27,
      failed: 2,
      flaky: 1,
      skipped: 3,
      durationMs: 12_345,
    },
  );
});

test("normalizes Vitest domain-test counts without inventing flaky totals", () => {
  assert.deepEqual(
    summarizeVitest({
      numPassedTests: 21,
      numFailedTests: 1,
      numPendingTests: 2,
      testDuration: 940,
    }),
    {
      passed: 21,
      failed: 1,
      flaky: null,
      skipped: 2,
      durationMs: 940,
    },
  );
});

test("supports the alternate Vitest stats shape and rejects invalid counts", () => {
  assert.deepEqual(
    summarizeVitest({
      stats: { passed: 4, failed: 0, pending: 1, duration: 500 },
    }),
    {
      passed: 4,
      failed: 0,
      flaky: null,
      skipped: 1,
      durationMs: 500,
    },
  );
  assert.equal(summarizePlaywright({ stats: { expected: -1 } }), null);
  assert.equal(summarizeVitest({ numPassedTests: "twenty-one" }), null);
});

test("renders separate suite rows and keeps unavailable counts explicit", () => {
  const markdown = renderJobSummary({
    label: "Workboard",
    jobStatus: "success",
    playwrightPath: "test-results/playwright-results.json",
    playwrightReport: {
      stats: { expected: 30, unexpected: 0, flaky: 0, skipped: 0, duration: 8_100 },
    },
    vitestPath: "unit-test-results/vitest-results.json",
    vitestReport: { numPassedTests: 21, numFailedTests: 0, numPendingTests: 0 },
  });

  assert.match(markdown, /Playwright browser tests \| 30 \| 0 \| 0 \| 0 \| 8 s/);
  assert.match(markdown, /Vitest domain tests \| 21 \| 0 \| — \| 0 \| —/);
  assert.match(markdown, /Workflow job status:\*\* success/);
});

test("reports missing JSON files instead of printing undefined values", () => {
  const markdown = renderJobSummary({
    label: "Todo",
    playwrightPath: "test-results/missing.json",
    playwrightReport: null,
  });

  assert.match(markdown, /\| Playwright browser tests \| — \| — \| — \| — \| — \|/);
  assert.match(markdown, /Report file not generated or unreadable: test-results\/missing.json/);
  assert.doesNotMatch(markdown, /undefined|null/);
});
