import { defineConfig } from "@playwright/test";

type BrowserName = "chromium" | "firefox" | "webkit";

const artifactDir = process.env.ARTIFACT_DIR ?? "test-results";
const allureResultsDir = process.env.ALLURE_RESULTS_DIR ?? `${artifactDir}/allure-results`;
const browserName = resolveBrowserName(process.env.BROWSER);
const workers = process.env.WORKERS ? Number(process.env.WORKERS) : undefined;
const grep = resolveTagGrep(process.env.TAGS);

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: {
    timeout: 5_000
  },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers,
  grep,
  outputDir: `${artifactDir}/raw`,
  reporter: [
    ["list"],
    ["json", { outputFile: `${artifactDir}/results.json` }],
    ["allure-playwright", { resultsDir: allureResultsDir, detail: true }],
    ["html", { outputFolder: `${artifactDir}/html`, open: "never" }]
  ],
  use: {
    browserName,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure"
  }
});

function resolveBrowserName(value: string | undefined): BrowserName {
  if (value === "firefox" || value === "webkit") {
    return value;
  }
  return "chromium";
}

function resolveTagGrep(value: string | undefined): RegExp | undefined {
  const tags = value
    ?.split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  if (!tags?.length) {
    return undefined;
  }

  return new RegExp(tags.map(escapeRegex).join("|"));
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
