import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

const textExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".md",
  ".svg",
  ".txt",
  ".yaml",
  ".yml",
]);
const roots = [
  ".github",
  "docs",
  "examples",
  "scripts",
  "site",
  "src",
  "tasks",
  "test",
];
const rootFiles = [
  ".editorconfig",
  ".gitattributes",
  ".gitignore",
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "LICENSE",
  "README.md",
  "README.zh-CN.md",
  "SECURITY.md",
  "package.json",
  "package-lock.json",
  "playwright.config.js",
];
const files = [...rootFiles];

for (const root of roots) {
  files.push(...(await collectFiles(root)));
}

for (const filename of files.sort()) {
  if (!textExtensions.has(path.extname(filename)) && !rootFiles.includes(filename)) {
    continue;
  }
  const content = await readFile(filename, "utf8");
  if (content.includes("\r")) {
    throw new Error(`${filename}: expected LF line endings.`);
  }
  if (!content.endsWith("\n")) {
    throw new Error(`${filename}: expected a final newline.`);
  }
  const lines = content.split("\n");
  const trailingWhitespace = lines.findIndex((line) => /[\t ]+$/u.test(line));
  if (trailingWhitespace !== -1) {
    throw new Error(
      `${filename}:${trailingWhitespace + 1}: trailing whitespace is not allowed.`,
    );
  }

  if (path.extname(filename) === ".json") {
    JSON.parse(content);
  }
  if (path.extname(filename) === ".js") {
    const result = spawnSync(process.execPath, ["--check", filename], {
      encoding: "utf8",
    });
    if (result.status !== 0) {
      throw new Error(result.stderr.trim());
    }
  }
}

process.stdout.write(`Checked ${files.length} repository files.\n`);

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const collected = [];
  for (const entry of entries) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      collected.push(...(await collectFiles(filename)));
    } else {
      collected.push(filename);
    }
  }
  return collected;
}
