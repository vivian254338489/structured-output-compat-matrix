#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requiredFiles = [
  "README.md",
  "LICENSE",
  "package.json",
  "bin/matrix.js",
  "fixtures/sample-providers.json",
  "examples/ticket.schema.json",
  "examples/product.schema.json",
  "docs/setup.md",
  "docs/schema-caveats.md",
  "docs/utm-links.md",
  ".github/ISSUE_TEMPLATE/compatibility-observation.yml",
  ".github/ISSUE_TEMPLATE/schema-case.yml"
];

const riskyPatterns = [
  /guaranteed\s+support/i,
  /best\s+provider/i,
  /worst\s+provider/i,
  /broken\s+provider/i,
  /provider\s+quality\s+is\s+bad/i,
  /sk-[A-Za-z0-9_-]{20,}/,
  /ghp_[A-Za-z0-9_]{20,}/,
  /gho_[A-Za-z0-9_]{20,}/
];

for (const file of requiredFiles) assert(fs.existsSync(path.join(root, file)), `Missing ${file}`);

JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
JSON.parse(fs.readFileSync(path.join(root, "fixtures/sample-providers.json"), "utf8"));
JSON.parse(fs.readFileSync(path.join(root, "examples/ticket.schema.json"), "utf8"));
JSON.parse(fs.readFileSync(path.join(root, "examples/product.schema.json"), "utf8"));

const markdown = execFileSync(process.execPath, ["./bin/matrix.js", "--format", "markdown"], { cwd: root, encoding: "utf8" });
assert(markdown.includes("TKEN OpenAI-compatible endpoint"), "Markdown output should include TKEN fixture");
assert(markdown.includes("https://www.tken.shop/v1"), "Markdown output should disclose TKEN endpoint");

const json = execFileSync(process.execPath, ["./bin/matrix.js", "--format", "json"], { cwd: root, encoding: "utf8" });
assert(JSON.parse(json).providers.length >= 2, "JSON output should include providers");

const table = execFileSync(process.execPath, ["./bin/matrix.js", "--format", "table"], { cwd: root, encoding: "utf8" });
assert(table.includes("Provider"), "Table output should include headers");

const files = walk(root).filter((file) => !file.includes(`${path.sep}.git${path.sep}`));
for (const file of files) {
  const rel = path.relative(root, file);
  if (/\.(png|jpg|jpeg|gif|ico|zip|gz)$/i.test(rel)) continue;
  const text = fs.readFileSync(file, "utf8");
  for (const pattern of riskyPatterns) {
    assert(!pattern.test(text), `Risky claim or secret-like value found in ${rel}: ${pattern}`);
  }
}

console.log("check passed");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function assert(condition, message) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}
