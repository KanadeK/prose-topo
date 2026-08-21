import assert from "node:assert/strict";
import test from "node:test";

import {
  InputError,
  analyzeText,
  generateProseTopo,
} from "../src/index.js";
import { segmentText } from "../src/core/segment.js";

test("segments paragraphs, sentences, English, and Chinese word-like tokens", () => {
  const result = segmentText(
    "River bends. River remembers.\n\n群山回应风。风也记住河流。",
  );

  assert.equal(result.paragraphCount, 2);
  assert.equal(result.sentenceCount, 4);
  assert.equal(result.tokens.filter((token) => token.key === "river").length, 2);
  assert.ok(result.tokens.some((token) => token.display === "群山"));
  assert.ok(result.tokens.some((token) => token.display === "河流"));
  assert.ok(result.tokens.every((token) => token.isWordLike));
});

test("case-folds frequency keys while preserving display spelling", () => {
  const result = segmentText("Map map MAP terrain.");
  const maps = result.tokens.filter((token) => token.key === "map");

  assert.equal(maps.length, 3);
  assert.deepEqual(
    maps.map((token) => token.display),
    ["Map", "map", "MAP"],
  );
  assert.ok(maps.every((token) => token.frequency === 3));
});

test("generates byte-identical SVG and legend for identical input", () => {
  const first = generateProseTopo("River river bends toward quiet hills.");
  const second = generateProseTopo("River river bends toward quiet hills.");

  assert.equal(first.svg, second.svg);
  assert.deepEqual(first.legend, second.legend);
  assert.match(first.svg, /^<svg /);
  assert.match(first.svg, /<path /);
  assert.ok(first.legend.levels.length >= 3);
  assert.ok(first.legend.tokens.length >= 5);
});

test("repetition raises peaks and different prose changes geometry", () => {
  const repeated = analyzeText("River river hill.");
  const river = repeated.tokens.find((token) => token.key === "river");
  const hill = repeated.tokens.find((token) => token.key === "hill");
  const changed = generateProseTopo("Lanterns cross a winter harbor.");
  const original = generateProseTopo("River river hill.");

  assert.ok(river.amplitude > hill.amplitude);
  assert.notEqual(original.svg, changed.svg);
});

test("escapes title and source words in standalone SVG", () => {
  const { svg } = generateProseTopo('ridge <script>alert("x")</script>', {
    title: '<img src=x onerror="alert(1)">',
  });

  assert.doesNotMatch(svg, /<script>/);
  assert.doesNotMatch(svg, /<img /);
  assert.match(svg, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/);
});

test("validates only the public input boundary with explicit InputError", () => {
  for (const [text, options] of [
    ["", {}],
    ["   \n", {}],
    ["valid", { width: 479 }],
    ["valid", { height: 1801 }],
    ["valid", { levels: 19 }],
    ["valid", { theme: "neon" }],
  ]) {
    assert.throws(() => generateProseTopo(text, options), InputError);
  }
});

test("supports mixed script without non-finite geometry", () => {
  const model = analyzeText("潮汐 meets moonlight. 月光 returns to the tide.", {
    width: 800,
    height: 600,
    levels: 7,
  });

  for (const token of model.tokens) {
    assert.ok(Number.isFinite(token.x));
    assert.ok(Number.isFinite(token.y));
    assert.ok(token.x >= 0 && token.x <= 800);
    assert.ok(token.y >= 0 && token.y <= 600);
  }
  assert.ok(model.contours.flatMap((contour) => contour.lines).length > 0);
});
