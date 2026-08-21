import assert from "node:assert/strict";
import test from "node:test";

import { marchingSquares } from "../src/core/contours.js";

test("extracts bounded line segments around a simple peak", () => {
  const field = new Float64Array([
    0, 0, 0,
    0, 2, 0,
    0, 0, 0,
  ]);
  const lines = marchingSquares(field, 3, 3, 1);

  assert.equal(lines.length, 4);
  for (const line of lines) {
    assert.equal(line.length, 2);
    for (const point of line) {
      assert.ok(Number.isFinite(point.x));
      assert.ok(Number.isFinite(point.y));
      assert.ok(point.x >= 0 && point.x <= 2);
      assert.ok(point.y >= 0 && point.y <= 2);
    }
  }
});

test("resolves a saddle cell deterministically", () => {
  const field = new Float64Array([
    2, 0,
    0, 2,
  ]);

  assert.deepEqual(
    marchingSquares(field, 2, 2, 1),
    marchingSquares(field, 2, 2, 1),
  );
  assert.equal(marchingSquares(field, 2, 2, 1).length, 2);
});
