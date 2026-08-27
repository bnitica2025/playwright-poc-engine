import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { printExecutionSummary, runExecutionConfigFile } from "framework-engine";

const dryRun = process.argv.includes("--dry-run");
const json = process.argv.includes("--json");
const configPath = optionValue("--config") ?? "framework-engine.yaml";
const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(scriptDirectory, "..");

process.chdir(projectDirectory);

const result = await runExecutionConfigFile(configPath, { dryRun });

if (json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  printExecutionSummary(result, process.stdout);
}

process.exitCode = result.exitCode;

function optionValue(name) {
  const index = process.argv.indexOf(name);
  if (index === -1) {
    return undefined;
  }

  return process.argv[index + 1];
}
