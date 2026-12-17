import { appendFileSync, readFileSync } from "node:fs";

const [label, reportPath] = process.argv.slice(2);
if (!label || !reportPath) {
  console.error("Usage: node append-playwright-summary.mjs <application> <json-report-path>");
  process.exitCode = 2;
} else {
  let lines = [`## ${label} — Playwright CI`];
  try {
    const report = JSON.parse(readFileSync(reportPath, "utf8"));
    const stats = report.stats || {};
    const passed = Number(stats.expected) || 0;
    const failed = Number(stats.unexpected) || 0;
    const flaky = Number(stats.flaky) || 0;
    const skipped = Number(stats.skipped) || 0;
    const total = Number.isFinite(stats.total)
      ? Number(stats.total)
      : passed + failed + flaky + skipped;
    lines.push(
      `- Browser test executions: **${total}**`,
      `- Passed: ${passed}`,
      `- Failed: ${failed}`,
      `- Flaky: ${flaky}`,
      `- Skipped: ${skipped}`,
      `- Duration: ${Math.round((Number(stats.duration) || 0) / 1000)} s`
    );
    if (failed > 0) lines.push("- Result: **FAILED**");
    else if (flaky > 0) lines.push("- Result: **PASSED WITH RETRIES**");
    else lines.push("- Result: **PASSED**");
  } catch (error) {
    lines.push(`- Summary unavailable: ${error.message}`);
  }
  const markdown = lines.join("\n") + "\n\n";
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown, "utf8");
  }
  process.stdout.write(markdown);
}
