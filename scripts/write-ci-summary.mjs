import { appendFileSync, readFileSync } from "node:fs";
import { renderJobSummary } from "./ci-summary-lib.mjs";

function option(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function readReport(filename) {
  if (!filename) return null;
  try {
    return JSON.parse(readFileSync(filename, "utf8"));
  } catch {
    return null;
  }
}

const label = option("--label") ?? "Test suite";
const playwrightPath = option("--playwright") ?? null;
const vitestPath = option("--vitest") ?? null;
const markdown = renderJobSummary({
  label,
  jobStatus: process.env.CI_JOB_STATUS ?? null,
  playwrightPath,
  playwrightReport: readReport(playwrightPath),
  vitestPath,
  vitestReport: readReport(vitestPath),
});
const output = markdown + "\n";
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, output, "utf8");
} else {
  process.stdout.write(output);
}
