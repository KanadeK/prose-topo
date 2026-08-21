#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { generateProseTopo, InputError } from "./index.js";

const USAGE = `Usage:
  prose-topo render <input.txt> --output <map.svg> [options]
  prose-topo sample <directory>

Options:
  --legend <file>       Write the traceable JSON legend
  --theme <name>        atlas, ink, or night (default: atlas)
  --width <pixels>      480–2400 (default: 1200)
  --height <pixels>     360–1800 (default: 800)
  --levels <count>      3–18 (default: 9)
  --title <text>        Accessible map title
  --help                Show this help
`;

try {
  await main(process.argv.slice(2));
} catch (error) {
  if (error instanceof InputError) {
    process.stderr.write(`prose-topo: ${error.message}\n`);
    process.exitCode = 2;
  } else {
    throw error;
  }
}

async function main(arguments_) {
  if (arguments_.length === 0 || arguments_[0] === "--help") {
    process.stdout.write(USAGE);
    return;
  }

  const [command, ...rest] = arguments_;
  if (command === "render") {
    await renderCommand(rest);
    return;
  }
  if (command === "sample") {
    await sampleCommand(rest);
    return;
  }
  throw new InputError(`Unknown command: ${command}.`);
}

async function renderCommand(arguments_) {
  const inputPath = arguments_[0];
  if (inputPath === undefined || inputPath.startsWith("--")) {
    throw new InputError("render requires an input text file.");
  }

  const parsed = parseRenderOptions(arguments_.slice(1));
  if (parsed.output === undefined) {
    throw new InputError("--output is required.");
  }

  const text = await readFile(inputPath, "utf8");
  const generated = generateProseTopo(text, parsed.generator);
  await writeFile(parsed.output, generated.svg, "utf8");
  if (parsed.legend !== undefined) {
    await writeFile(
      parsed.legend,
      `${JSON.stringify(generated.legend, null, 2)}\n`,
      "utf8",
    );
  }
  process.stdout.write(`Wrote ${path.resolve(parsed.output)}\n`);
}

function parseRenderOptions(arguments_) {
  const parsed = { generator: {} };
  const generatorNames = new Map([
    ["--theme", "theme"],
    ["--width", "width"],
    ["--height", "height"],
    ["--levels", "levels"],
    ["--title", "title"],
  ]);

  for (let index = 0; index < arguments_.length; index += 2) {
    const name = arguments_[index];
    const value = arguments_[index + 1];
    if (value === undefined || value.startsWith("--")) {
      throw new InputError(`${name} requires a value.`);
    }
    if (name === "--output") {
      parsed.output = value;
    } else if (name === "--legend") {
      parsed.legend = value;
    } else if (generatorNames.has(name)) {
      const optionName = generatorNames.get(name);
      parsed.generator[optionName] = ["width", "height", "levels"].includes(
        optionName,
      )
        ? Number(value)
        : value;
    } else {
      throw new InputError(`Unknown option: ${name}.`);
    }
  }
  return parsed;
}

async function sampleCommand(arguments_) {
  if (arguments_.length !== 1) {
    throw new InputError("sample requires exactly one output directory.");
  }
  const directory = arguments_[0];
  const text = await readFile(
    new URL("../examples/prose-topo-sample.txt", import.meta.url),
    "utf8",
  );
  const generated = generateProseTopo(text, {
    title: "Where Words Become Terrain / 文字成山",
  });
  await mkdir(directory, { recursive: true });
  const svgPath = path.join(directory, "prose-topo-sample.svg");
  const legendPath = path.join(directory, "prose-topo-sample.json");
  await writeFile(svgPath, generated.svg, "utf8");
  await writeFile(
    legendPath,
    `${JSON.stringify(generated.legend, null, 2)}\n`,
    "utf8",
  );
  process.stdout.write(`Wrote ${path.resolve(svgPath)}\n`);
  process.stdout.write(`Wrote ${path.resolve(legendPath)}\n`);
}
