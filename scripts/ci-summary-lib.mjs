const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function firstCount(...values) {
  for (const value of values) {
    if (Number.isSafeInteger(value) && value >= 0) return value;
  }
  return null;
}

function firstDuration(...values) {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) return value;
  }
  return null;
}

export function summarizePlaywright(report) {
  if (!isRecord(report) || !isRecord(report.stats)) return null;
  const stats = report.stats;
  const summary = {
    passed: firstCount(stats.expected),
    failed: firstCount(stats.unexpected),
    flaky: firstCount(stats.flaky),
    skipped: firstCount(stats.skipped),
    durationMs: firstDuration(stats.duration),
  };
  return [summary.passed, summary.failed, summary.flaky, summary.skipped].some(
    (value) => value !== null,
  ) ? summary : null;
}

export function summarizeVitest(report) {
  if (!isRecord(report)) return null;
  const stats = isRecord(report.stats) ? report.stats : {};
  const summary = {
    passed: firstCount(report.numPassedTests, stats.passed),
    failed: firstCount(report.numFailedTests, stats.failed),
    flaky: null,
    skipped: firstCount(
      report.numPendingTests,
      report.numSkippedTests,
      report.numTodoTests,
      stats.pending,
      stats.skipped,
    ),
    durationMs: firstDuration(report.testDuration, stats.duration),
  };
  return [summary.passed, summary.failed, summary.skipped].some(
    (value) => value !== null,
  ) ? summary : null;
}

function display(value) {
  return value === null || value === undefined ? "—" : String(value);
}

function safeLabel(value) {
  return String(value || "Test suite").replaceAll("|", "\\|").replaceAll("\n", " ");
}

export function renderJobSummary({
  label,
  jobStatus = null,
  playwrightPath = null,
  playwrightReport = null,
  vitestPath = null,
  vitestReport = null,
}) {
  const title = safeLabel(label);
  const rows = [];
  const warnings = [];

  if (playwrightPath) {
    const summary = summarizePlaywright(playwrightReport);
    if (!summary) warnings.push(playwrightPath);
    rows.push([
      "Playwright browser tests",
      summary?.passed ?? null,
      summary?.failed ?? null,
      summary?.flaky ?? null,
      summary?.skipped ?? null,
      summary?.durationMs === null || summary?.durationMs === undefined
        ? "—"
        : String(Math.round(summary.durationMs / 1000)) + " s",
    ]);
  }

  if (vitestPath) {
    const summary = summarizeVitest(vitestReport);
    if (!summary) warnings.push(vitestPath);
    rows.push([
      "Vitest domain tests",
      summary?.passed ?? null,
      summary?.failed ?? null,
      summary?.flaky ?? null,
      summary?.skipped ?? null,
      summary?.durationMs === null || summary?.durationMs === undefined
        ? "—"
        : String(Math.round(summary.durationMs / 1000)) + " s",
    ]);
  }

  const lines = [
    "## " + title + " — automated test summary",
    "",
    "| Suite | Passed | Failed | Flaky | Skipped / pending | Duration |",
    "|---|---:|---:|---:|---:|---:|",
    ...rows.map((row) =>
      "| " + row[0] + " | " + display(row[1]) + " | " + display(row[2]) + " | " + display(row[3]) + " | " + display(row[4]) + " | " + row[5] + " |",
    ),
    "",
  ];

  if (jobStatus) lines.push("**Workflow job status:** " + safeLabel(jobStatus), "");
  if (warnings.length) {
    lines.push(
      "Report file not generated or unreadable: " + warnings.map(safeLabel).join(", "),
      "",
    );
  }
  return lines.join("\n");
}
