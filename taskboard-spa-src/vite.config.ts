import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/E2E-Automation/taskboard-spa/",
  plugins: [react()],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    clearMocks: true,
    restoreMocks: true,
    reporters: ["json", ...configDefaults.reporters],
    outputFile: {
      json: "./unit-test-results/vitest-results.json",
    },
  },
});
