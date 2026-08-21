export class InputError extends Error {
  constructor(message) {
    super(message);
    this.name = "InputError";
  }
}

const DEFAULT_OPTIONS = Object.freeze({
  width: 1200,
  height: 800,
  levels: 9,
  theme: "atlas",
  title: "ProseTopo",
});

const THEMES = new Set(["atlas", "ink", "night"]);
const OPTION_KEYS = new Set(Object.keys(DEFAULT_OPTIONS));

export function normalizeInput(text, rawOptions = {}) {
  if (typeof text !== "string") {
    throw new InputError("Text must be a string.");
  }
  if (
    rawOptions === null ||
    typeof rawOptions !== "object" ||
    Array.isArray(rawOptions)
  ) {
    throw new InputError("Options must be an object.");
  }

  for (const key of Object.keys(rawOptions)) {
    if (!OPTION_KEYS.has(key)) {
      throw new InputError(`Unknown option: ${key}.`);
    }
  }

  const normalizedText = text.replace(/\r\n?/g, "\n");
  const codePointLength = Array.from(normalizedText).length;
  if (codePointLength === 0 || normalizedText.trim().length === 0) {
    throw new InputError("Text must not be empty.");
  }
  if (codePointLength > 100_000) {
    throw new InputError("Text must contain at most 100000 Unicode code points.");
  }

  const options = { ...DEFAULT_OPTIONS, ...rawOptions };
  assertIntegerInRange("width", options.width, 480, 2400);
  assertIntegerInRange("height", options.height, 360, 1800);
  assertIntegerInRange("levels", options.levels, 3, 18);

  if (!THEMES.has(options.theme)) {
    throw new InputError("Theme must be atlas, ink, or night.");
  }
  if (
    typeof options.title !== "string" ||
    options.title.trim().length === 0 ||
    Array.from(options.title).length > 160
  ) {
    throw new InputError("Title must contain 1 to 160 Unicode code points.");
  }

  return {
    text: normalizedText,
    options: { ...options, title: options.title.trim() },
  };
}

function assertIntegerInRange(name, value, minimum, maximum) {
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new InputError(
      `${name} must be an integer from ${minimum} to ${maximum}.`,
    );
  }
}
