export function marchingSquares(field, width, height, threshold) {
  const lines = [];

  for (let y = 0; y < height - 1; y += 1) {
    for (let x = 0; x < width - 1; x += 1) {
      const topLeft = field[y * width + x];
      const topRight = field[y * width + x + 1];
      const bottomLeft = field[(y + 1) * width + x];
      const bottomRight = field[(y + 1) * width + x + 1];
      const crossings = [];

      addCrossing(crossings, "top", x, y, topLeft, topRight, threshold);
      addCrossing(
        crossings,
        "right",
        x,
        y,
        topRight,
        bottomRight,
        threshold,
      );
      addCrossing(
        crossings,
        "bottom",
        x,
        y,
        bottomLeft,
        bottomRight,
        threshold,
      );
      addCrossing(
        crossings,
        "left",
        x,
        y,
        topLeft,
        bottomLeft,
        threshold,
      );

      if (crossings.length === 2) {
        lines.push([crossings[0].point, crossings[1].point]);
      } else if (crossings.length === 4) {
        const byEdge = Object.fromEntries(
          crossings.map(({ edge, point }) => [edge, point]),
        );
        const center =
          (topLeft + topRight + bottomLeft + bottomRight) / 4;
        if (center >= threshold) {
          lines.push(
            [byEdge.top, byEdge.left],
            [byEdge.right, byEdge.bottom],
          );
        } else {
          lines.push(
            [byEdge.top, byEdge.right],
            [byEdge.bottom, byEdge.left],
          );
        }
      }
    }
  }

  return lines;
}

function addCrossing(crossings, edge, x, y, first, second, threshold) {
  if ((first >= threshold) === (second >= threshold)) {
    return;
  }

  const ratio = (threshold - first) / (second - first);
  const point =
    edge === "top"
      ? { x: x + ratio, y }
      : edge === "right"
        ? { x: x + 1, y: y + ratio }
        : edge === "bottom"
          ? { x: x + ratio, y: y + 1 }
          : { x, y: y + ratio };
  crossings.push({ edge, point });
}
