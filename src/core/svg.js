const PALETTES = Object.freeze({
  atlas: {
    background: "#f3ead7",
    border: "#ad9270",
    contour: "#365f50",
    contourHigh: "#9a4f35",
    ink: "#25362f",
    muted: "#766b5c",
    marker: "#b5693d",
  },
  ink: {
    background: "#f5f4ef",
    border: "#a7aaa4",
    contour: "#313a38",
    contourHigh: "#171c1b",
    ink: "#171c1b",
    muted: "#626967",
    marker: "#6b7370",
  },
  night: {
    background: "#111a21",
    border: "#526673",
    contour: "#77b9a5",
    contourHigh: "#efb36e",
    ink: "#eef3ec",
    muted: "#9caea9",
    marker: "#efb36e",
  },
});

export function renderSvg(model) {
  const { width, height, theme } = model.options;
  const palette = PALETTES[theme];
  const labels = chooseLabels(model.tokens, width, height);
  const titleAttributes = `font-family="Georgia, 'Noto Serif', serif" font-size="${format(Math.max(24, width * 0.027))}" font-weight="600" letter-spacing="0.02em" fill="${palette.ink}"`;
  const metaAttributes = `font-family="ui-monospace, 'Cascadia Mono', monospace" font-size="${format(Math.max(11, width * 0.0105))}" font-weight="500" letter-spacing="0.08em" fill="${palette.muted}"`;
  const peakAttributes = `font-family="ui-monospace, 'Cascadia Mono', monospace" font-size="${format(Math.max(10, width * 0.0095))}" font-weight="600" paint-order="stroke" stroke="${palette.background}" stroke-width="4" stroke-linejoin="round" fill="${palette.ink}"`;
  const contourPaths = model.contours
    .map((contour, index) => {
      const path = contour.lines
        .map(
          ([start, end]) =>
            `M ${format(start.x)} ${format(start.y)} L ${format(end.x)} ${format(end.y)}`,
        )
        .join(" ");
      const isIndex = (index + 1) % 3 === 0;
      const color =
        index === model.contours.length - 1
          ? palette.contourHigh
          : palette.contour;
      return `    <path d="${path}" fill="none" stroke="${color}" stroke-width="${isIndex ? 1.8 : 1}" opacity="${isIndex ? 0.82 : 0.56}" vector-effect="non-scaling-stroke"/>`;
    })
    .join("\n");
  const markers = model.tokens
    .map(
      (token) =>
        `    <circle cx="${format(token.x)}" cy="${format(token.y)}" r="${format(1.4 + Math.min(token.frequency, 5) * 0.35)}" fill="${palette.marker}" opacity="0.52"/>`,
    )
    .join("\n");
  const labelNodes = labels
    .map(
      (token) =>
        `    <text x="${format(token.x + 7)}" y="${format(token.y - 7)}" ${peakAttributes}>${escapeXml(token.display)}${token.frequency > 1 ? ` ×${token.frequency}` : ""}</text>`,
    )
    .join("\n");
  const title = escapeXml(model.title);
  const description = escapeXml(
    `A deterministic contour map of ${model.summary.tokens} word occurrences across ${model.summary.paragraphs} paragraphs.`,
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="prose-topo-title prose-topo-description">
  <title id="prose-topo-title">${title}</title>
  <desc id="prose-topo-description">${description}</desc>
  <rect width="${width}" height="${height}" fill="${palette.background}"/>
  <rect x="18" y="18" width="${width - 36}" height="${height - 36}" rx="3" fill="none" stroke="${palette.border}" stroke-width="1"/>
  <g aria-label="Contour lines">
${contourPaths}
  </g>
  <g aria-label="Word peaks">
${markers}
${labelNodes}
  </g>
  <g aria-label="Map heading">
    <text x="${format(width * 0.06)}" y="${format(Math.max(48, height * 0.075))}" ${titleAttributes}>${title}</text>
    <text x="${format(width * 0.06)}" y="${format(Math.max(68, height * 0.105))}" ${metaAttributes}>${model.summary.tokens} WORDS · ${model.summary.uniqueTokens} UNIQUE · ${model.summary.sentences} SENTENCES · ${model.summary.paragraphs} PARAGRAPHS</text>
  </g>
  <g aria-label="Elevation key">
    <line x1="${format(width * 0.06)}" y1="${format(height - 48)}" x2="${format(width * 0.14)}" y2="${format(height - 48)}" stroke="${palette.contour}" stroke-width="1.5"/>
    <text x="${format(width * 0.155)}" y="${format(height - 44)}" ${metaAttributes}>CONTOURS FROM WORD OCCURRENCE PEAKS · PROSETOPO</text>
  </g>
</svg>
`;
}

function chooseLabels(tokens, width, height) {
  const unique = new Map();
  for (const token of tokens) {
    const current = unique.get(token.key);
    if (
      current === undefined ||
      token.amplitude > current.amplitude ||
      (token.amplitude === current.amplitude && token.tokenIndex < current.tokenIndex)
    ) {
      unique.set(token.key, token);
    }
  }

  const candidates = [...unique.values()].sort(
    (left, right) =>
      right.amplitude - left.amplitude || left.tokenIndex - right.tokenIndex,
  );
  const chosen = [];
  for (const candidate of candidates) {
    const clear = chosen.every(
      (label) =>
        Math.abs(label.x - candidate.x) > Math.max(72, width * 0.075) ||
        Math.abs(label.y - candidate.y) > Math.max(24, height * 0.035),
    );
    if (clear) {
      chosen.push(candidate);
    }
    if (chosen.length === 14) {
      break;
    }
  }
  return chosen;
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function format(value) {
  return Number(value.toFixed(3)).toString();
}
