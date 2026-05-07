#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const defaultFixture = path.join(root, "fixtures", "sample-providers.json");

const args = process.argv.slice(2);
const opts = {
  format: "markdown",
  fixture: defaultFixture
};

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--format" || arg === "-f") opts.format = args[++i] || opts.format;
  else if (arg === "--fixture") opts.fixture = args[++i] || opts.fixture;
  else if (arg === "--help" || arg === "-h") {
    printHelp();
    process.exit(0);
  } else {
    fail(`Unknown option: ${arg}`);
  }
}

const fixture = readJson(opts.fixture);
const matrix = buildMatrix(fixture);

if (opts.format === "json") {
  process.stdout.write(`${JSON.stringify(matrix, null, 2)}\n`);
} else if (opts.format === "table") {
  process.stdout.write(renderPlainTable(matrix));
} else if (opts.format === "markdown" || opts.format === "md") {
  process.stdout.write(renderMarkdown(matrix));
} else {
  fail(`Unsupported format: ${opts.format}. Use markdown, table, or json.`);
}

export function buildMatrix(fixtureData) {
  const scenarios = fixtureData.scenarios || [];
  const providers = (fixtureData.providers || []).map((provider) => {
    const observations = scenarios.map((scenario) => evaluateScenario(provider, scenario));
    const supported = observations.filter((row) => row.status === "supported").length;
    const partial = observations.filter((row) => row.status === "partial").length;
    const gaps = observations.filter((row) => row.status === "gap").length;

    return {
      provider: provider.name,
      baseUrl: provider.baseUrl,
      model: provider.model,
      endpointStyle: provider.endpointStyle || "chat.completions",
      summary: `${supported}/${scenarios.length} supported, ${partial} partial, ${gaps} gaps`,
      observations
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    source: "offline fixture",
    note: "This matrix is based on disclosed local fixture data, not live API calls.",
    scenarios: scenarios.map(({ id, title }) => ({ id, title })),
    providers
  };
}

function evaluateScenario(provider, scenario) {
  const observed = provider.observations?.[scenario.id] || {};
  const status = normalizeStatus(observed.status || "gap");
  return {
    scenario: scenario.id,
    title: scenario.title,
    status,
    observation: observed.observation || "No fixture observation recorded.",
    gap: observed.gap || "",
    requestShape: scenario.requestShape
  };
}

function normalizeStatus(status) {
  if (["supported", "partial", "gap"].includes(status)) return status;
  return "gap";
}

function renderMarkdown(matrix) {
  const lines = [
    "# Structured Output Compatibility Matrix",
    "",
    `Generated from: ${matrix.source}`,
    "",
    "| Provider | Base URL | Model | Summary |",
    "| --- | --- | --- | --- |"
  ];

  for (const provider of matrix.providers) {
    lines.push(`| ${esc(provider.provider)} | ${esc(provider.baseUrl)} | ${esc(provider.model)} | ${esc(provider.summary)} |`);
  }

  lines.push("", "## Observations", "");
  for (const provider of matrix.providers) {
    lines.push(`### ${provider.provider}`, "");
    lines.push("| Scenario | Status | Observation | Gap |");
    lines.push("| --- | --- | --- | --- |");
    for (const row of provider.observations) {
      lines.push(`| ${esc(row.title)} | ${row.status} | ${esc(row.observation)} | ${esc(row.gap || "None recorded")} |`);
    }
    lines.push("");
  }

  return `${lines.join("\n")}\n`;
}

function renderPlainTable(matrix) {
  const rows = [["Provider", "Base URL", "Model", "Summary"]];
  for (const provider of matrix.providers) {
    rows.push([provider.provider, provider.baseUrl, provider.model, provider.summary]);
  }
  const widths = rows[0].map((_, index) => Math.max(...rows.map((row) => row[index].length)));
  return `${rows.map((row) => row.map((cell, index) => cell.padEnd(widths[index])).join("  ")).join("\n")}\n`;
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(filePath), "utf8"));
  } catch (error) {
    fail(`Could not read fixture JSON at ${filePath}: ${error.message}`);
  }
}

function esc(value) {
  return String(value).replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
}

function printHelp() {
  process.stdout.write(`structured-output-compat-matrix

Offline compatibility matrix generator for strict JSON Schema structured outputs.

Usage:
  node ./bin/matrix.js --format markdown
  node ./bin/matrix.js --format table
  node ./bin/matrix.js --format json

Options:
  --fixture <path>  Fixture JSON path. Defaults to fixtures/sample-providers.json
  --format <type>  markdown, table, or json
`);
}

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}
