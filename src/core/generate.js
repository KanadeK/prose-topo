import { marchingSquares } from "./contours.js";
import { InputError, normalizeInput } from "./options.js";
import { segmentText } from "./segment.js";
import { renderSvg } from "./svg.js";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function analyzeText(text, rawOptions) {
  const normalized = normalizeInput(text, rawOptions);
  const segmented = segmentText(normalized.text);
  if (segmented.tokens.length === 0) {
    throw new InputError("Text must contain at least one word-like token.");
  }

  const tokens = layoutTokens(
    segmented,
    normalized.options,
    hash32(normalized.text),
  );
  const scalar = buildScalarField(tokens, normalized.options);
  const contours = buildContours(scalar, normalized.options);

  return {
    version: 1,
    title: normalized.options.title,
    options: normalized.options,
    summary: {
      paragraphs: segmented.paragraphCount,
      sentences: segmented.sentenceCount,
      tokens: tokens.length,
      uniqueTokens: segmented.uniqueTokenCount,
    },
    levels: contours.map(({ elevation }) => elevation),
    tokens,
    contours,
  };
}

export function generateProseTopo(text, options) {
  const model = analyzeText(text, options);
  return {
    svg: renderSvg(model),
    legend: toLegend(model),
  };
}

function layoutTokens(segmented, options, textHash) {
  const { width, height } = options;
  const top = Math.max(72, height * 0.1);
  const bottom = Math.max(54, height * 0.08);
  const side = Math.max(48, width * 0.07);
  const usableWidth = width - side * 2;
  const usableHeight = height - top - bottom;
  const center = { x: width / 2, y: top + usableHeight / 2 };
  const minimumDimension = Math.min(usableWidth, usableHeight);
  const paragraphCenters = [];
  const seedAngle = (textHash / 0xffffffff) * Math.PI * 2;

  for (let index = 0; index < segmented.paragraphCount; index += 1) {
    if (segmented.paragraphCount === 1) {
      paragraphCenters.push(center);
      continue;
    }
    const radius =
      minimumDimension *
      Math.min(0.36, 0.16 + Math.sqrt(segmented.paragraphCount) * 0.035) *
      Math.sqrt((index + 0.35) / segmented.paragraphCount);
    const angle = seedAngle + index * GOLDEN_ANGLE;
    paragraphCenters.push({
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius,
    });
  }

  const localRadius =
    minimumDimension *
    (segmented.paragraphCount === 1
      ? 0.36
      : Math.max(0.09, 0.26 / Math.sqrt(segmented.paragraphCount)));

  return segmented.tokens.map((token) => {
    const paragraphCenter = paragraphCenters[token.paragraphIndex];
    const progress = (token.sentenceTokenIndex + 1) / (token.sentenceTokenCount + 1);
    const sentenceAngle =
      seedAngle + token.paragraphSentenceIndex * GOLDEN_ANGLE;
    const jitter =
      hashUnit(`${textHash}:${token.tokenIndex}:${token.key}`) - 0.5;
    const angle = sentenceAngle + (progress - 0.5) * 1.05 + jitter * 0.18;
    const radius = localRadius * (0.18 + progress * 0.78);
    const displayLength = Array.from(token.display).length;
    const x = clamp(
      paragraphCenter.x + Math.cos(angle) * radius + jitter * localRadius * 0.1,
      side,
      width - side,
    );
    const y = clamp(
      paragraphCenter.y + Math.sin(angle) * radius + jitter * localRadius * 0.08,
      top,
      height - bottom,
    );

    return {
      display: token.display,
      key: token.key,
      paragraphIndex: token.paragraphIndex,
      sentenceIndex: token.sentenceIndex,
      tokenIndex: token.tokenIndex,
      frequency: token.frequency,
      x: round(x),
      y: round(y),
      amplitude: round(
        1 + Math.log2(token.frequency) * 0.75 + Math.min(displayLength, 12) * 0.025,
      ),
      spread: round(
        clamp(
          minimumDimension * (0.032 + Math.min(displayLength, 12) * 0.0018),
          16,
          52,
        ),
      ),
    };
  });
}

function buildScalarField(tokens, options) {
  const gridWidth = clamp(Math.round(options.width / 8), 60, 180);
  const gridHeight = clamp(Math.round(options.height / 8), 45, 135);
  const field = new Float64Array(gridWidth * gridHeight);
  const cellWidth = options.width / (gridWidth - 1);
  const cellHeight = options.height / (gridHeight - 1);

  for (const token of tokens) {
    const centerX = token.x / cellWidth;
    const centerY = token.y / cellHeight;
    const spreadX = token.spread / cellWidth;
    const spreadY = token.spread / cellHeight;
    const startX = Math.max(0, Math.floor(centerX - spreadX * 3));
    const endX = Math.min(gridWidth - 1, Math.ceil(centerX + spreadX * 3));
    const startY = Math.max(0, Math.floor(centerY - spreadY * 3));
    const endY = Math.min(gridHeight - 1, Math.ceil(centerY + spreadY * 3));

    for (let y = startY; y <= endY; y += 1) {
      const distanceY = (y - centerY) / spreadY;
      for (let x = startX; x <= endX; x += 1) {
        const distanceX = (x - centerX) / spreadX;
        const distanceSquared = distanceX ** 2 + distanceY ** 2;
        field[y * gridWidth + x] +=
          token.amplitude * Math.exp(-0.5 * distanceSquared);
      }
    }
  }

  let maximum = 0;
  for (const value of field) {
    maximum = Math.max(maximum, value);
  }
  return { field, gridWidth, gridHeight, maximum };
}

function buildContours(scalar, options) {
  const contours = [];
  for (let index = 0; index < options.levels; index += 1) {
    const progress = index / Math.max(1, options.levels - 1);
    const elevation = scalar.maximum * (0.12 + progress * 0.72);
    const gridLines = marchingSquares(
      scalar.field,
      scalar.gridWidth,
      scalar.gridHeight,
      elevation,
    );
    contours.push({
      elevation: round(elevation),
      lines: gridLines.map((line) =>
        line.map((point) => ({
          x: round((point.x / (scalar.gridWidth - 1)) * options.width),
          y: round((point.y / (scalar.gridHeight - 1)) * options.height),
        })),
      ),
    });
  }
  return contours;
}

function toLegend(model) {
  return {
    version: model.version,
    title: model.title,
    options: model.options,
    summary: model.summary,
    levels: model.levels,
    tokens: model.tokens,
  };
}

function hash32(value) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function hashUnit(value) {
  return hash32(value) / 0xffffffff;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function round(value) {
  return Number(value.toFixed(3));
}
