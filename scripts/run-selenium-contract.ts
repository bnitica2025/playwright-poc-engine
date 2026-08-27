import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Builder } from "selenium-webdriver";
import { Options as ChromeOptions } from "selenium-webdriver/chrome.js";
import { SeleniumCheckoutPage } from "../src/pages/selenium/SeleniumCheckoutPage.ts";
import { checkoutScenarios, type CheckoutScenario } from "../src/specs/checkoutContract.ts";

interface EngineJsonTest {
  id: string;
  name: string;
  status: "passed" | "failed" | "skipped" | "timedout";
  durationMs: number;
  error?: {
    message: string;
    stack?: string;
  };
}

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(scriptDirectory, "..");
const artifactDirectory = resolve(process.env.ARTIFACT_DIR ?? "test-results/selenium");
const reportPath = resolve(artifactDirectory, "results.json");
const runStartedAt = new Date().toISOString();
const selectedScenarios = filterByTags(checkoutScenarios, process.env.TAGS);
const results: EngineJsonTest[] = [];

process.chdir(projectDirectory);
await mkdir(artifactDirectory, { recursive: true });

for (const scenario of selectedScenarios) {
  const startedAt = Date.now();
  const driver = await createChromeDriver();

  try {
    await scenario.run(new SeleniumCheckoutPage(driver));
    results.push({
      id: scenario.id,
      name: withTags(scenario),
      status: "passed",
      durationMs: Date.now() - startedAt
    });
  } catch (error) {
    results.push({
      id: scenario.id,
      name: withTags(scenario),
      status: "failed",
      durationMs: Date.now() - startedAt,
      error: normalizeError(error)
    });
  } finally {
    await driver.quit().catch(() => undefined);
  }
}

await writeFile(
  reportPath,
  `${JSON.stringify(
    {
      stats: {
        startTime: runStartedAt,
        endTime: new Date().toISOString()
      },
      tests: results
    },
    null,
    2,
  )}\n`,
);

printSummary(results, reportPath);
process.exitCode = results.some((result) => result.status === "failed" || result.status === "timedout") ? 1 : 0;

async function createChromeDriver() {
  const options = new ChromeOptions()
    .addArguments("--headless=new")
    .addArguments("--no-sandbox")
    .addArguments("--disable-dev-shm-usage");

  const chromeBinaryPath = process.env.CHROME_BINARY_PATH;
  if (chromeBinaryPath) {
    options.setBinaryPath(chromeBinaryPath);
  }

  return new Builder()
    .forBrowser("chrome")
    .setChromeOptions(options as unknown as Parameters<Builder["setChromeOptions"]>[0])
    .build();
}

function filterByTags(scenarios: CheckoutScenario[], rawTags: string | undefined): CheckoutScenario[] {
  const requestedTags = rawTags
    ?.split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  if (!requestedTags?.length) {
    return scenarios;
  }

  return scenarios.filter((scenario) => scenario.tags.some((tag) => requestedTags.includes(tag)));
}

function withTags(scenario: CheckoutScenario): string {
  return `${scenario.name} ${scenario.tags.join(" ")}`;
}

function normalizeError(error: unknown): { message: string; stack?: string } {
  if (error instanceof Error) {
    return {
      message: error.message,
      stack: error.stack
    };
  }

  return {
    message: String(error)
  };
}

function printSummary(resultsToPrint: EngineJsonTest[], outputPath: string): void {
  const passed = resultsToPrint.filter((result) => result.status === "passed").length;
  const failed = resultsToPrint.filter((result) => result.status === "failed").length;
  const skipped = resultsToPrint.filter((result) => result.status === "skipped").length;
  const timedout = resultsToPrint.filter((result) => result.status === "timedout").length;

  process.stdout.write(`Selenium contract results written to ${outputPath}\n`);
  process.stdout.write(`Passed: ${passed}\n`);
  process.stdout.write(`Failed: ${failed}\n`);
  process.stdout.write(`Skipped: ${skipped}\n`);
  process.stdout.write(`Timed out: ${timedout}\n`);
  process.stdout.write(`Total: ${resultsToPrint.length}\n`);
}
