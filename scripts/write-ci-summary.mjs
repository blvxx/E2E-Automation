import { appendFileSync, existsSync, readFileSync } from "node:fs";

function option(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function readReport(filename) {
  if (!filename || !existsSync(filename)) return null;
  try {
    return JSON.parse(readFileSync(filename, "utf8"));
  } catch {
    return null;
  }
}

function count(value) {
  return Number.isFinite(value) ? String(value) : "—";
}

function playwrightCounts(report) {
  const stats = report?.stats ?? {};
  return {
    passed: stats.expected,
    failed: stats.unexpected,
    flaky: stats.flaky,
    skipped: stats.skipped,
  };
}

function vitestCounts(report) {
  return {
    passed: report?.numPassedTests ?? report?.stats?.passed,
    failed: report?.numFailedTests ?? report?.stats?.failed,
    flaky: "—",
    skipped: report?.numPendingTests ?? report?.numSkippedTests ?? report?.numTodoTests,
  };
}

const label = option("--label") ?? "Test suite";
const playwrightFile = option("--playwright");
const vitestFile = option("--vitest");
const playwright = readReport(playwrightFile);
const vitest = readReport(vitestFile);
const rows = [];

if (playwrightFile) rows.push(["Playwright browser tests", playwrightCounts(playwright)]);
if (vitestFile) rows.push(["Vitest domain tests", vitestCounts(vitest)]);

const lines = [
  `## ${label} — automated test summary`,
  "",
  "| Suite | Passed | Failed | Flaky | Skipped / pending |",
  "|---|---:|---:|---:|---:|",
  ...rows.map(([name, values]) =>
    `| ${name} | ${count(values.passed)} | ${count(values.failed)} | ${count(values.flaky)} | ${count(values.skipped)} |`
  ),
  "",
];

const jobStatus = process.env.CI_JOB_STATUS;
if (jobStatus) lines.push(`**Workflow job status:** ${jobStatus}`, "");

const missing = [];
if (playwrightFile && !playwright) missing.push(playwrightFile);
if (vitestFile && !vitest) missing.push(vitestFile);
if (missing.length) {
  lines.push(`Report file not generated or unreadable: ${missing.join(", ")}`, "");
}

const output = lines.join("\n");
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, output);
} else {
  process.stdout.write(output);
}
