import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import test from "node:test";

const execFileAsync = promisify(execFile);
const cliPath = path.resolve("src/cli.js");

test("render writes real deterministic SVG and JSON files", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "prose-topo-cli-"));
  try {
    const input = path.join(directory, "passage.txt");
    const svg = path.join(directory, "map.svg");
    const legend = path.join(directory, "map.json");
    await writeFile(input, "River river meets the mountain. 山回应河流。", "utf8");

    await runCli([
      "render",
      input,
      "--output",
      svg,
      "--legend",
      legend,
      "--theme",
      "ink",
      "--width",
      "800",
      "--height",
      "600",
      "--levels",
      "7",
      "--title",
      "Confluence",
    ]);
    const firstSvg = await readFile(svg, "utf8");
    const parsedLegend = JSON.parse(await readFile(legend, "utf8"));
    await runCli([
      "render",
      input,
      "--output",
      svg,
      "--legend",
      legend,
      "--theme",
      "ink",
      "--width",
      "800",
      "--height",
      "600",
      "--levels",
      "7",
      "--title",
      "Confluence",
    ]);

    assert.match(firstSvg, /^<svg /);
    assert.equal(await readFile(svg, "utf8"), firstSvg);
    assert.equal(parsedLegend.title, "Confluence");
    assert.equal(parsedLegend.options.theme, "ink");
    assert.ok(parsedLegend.tokens.length >= 7);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("sample creates the bundled bilingual artifacts", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "prose-topo-sample-"));
  try {
    await runCli(["sample", directory]);
    assert.match(
      await readFile(path.join(directory, "prose-topo-sample.svg"), "utf8"),
      /<path /,
    );
    const legend = JSON.parse(
      await readFile(path.join(directory, "prose-topo-sample.json"), "utf8"),
    );
    assert.ok(legend.summary.paragraphs >= 2);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("expected argument errors exit 2 with a concise message", async () => {
  await assert.rejects(
    runCli(["render", "missing-input.txt"]),
    (error) => {
      assert.equal(error.code, 2);
      assert.match(error.stderr, /^prose-topo: --output is required\./);
      assert.doesNotMatch(error.stderr, /\n\s+at /);
      return true;
    },
  );
});

async function runCli(arguments_) {
  return execFileAsync(process.execPath, [cliPath, ...arguments_], {
    encoding: "utf8",
    windowsHide: true,
  });
}
