import { generateProseTopo, InputError } from "./lib/index.js";
import { SAMPLE_TEXT } from "./sample.js";

const form = document.querySelector("#generator-form");
const titleInput = document.querySelector("#map-title");
const passageInput = document.querySelector("#passage");
const themeInput = document.querySelector("#theme");
const levelsInput = document.querySelector("#levels");
const levelsOutput = document.querySelector("#levels-value");
const characterCount = document.querySelector("#character-count");
const status = document.querySelector("#generation-status");
const preview = document.querySelector("#map-preview");
const tokenCount = document.querySelector('[data-testid="token-count"]');
const uniqueCount = document.querySelector('[data-testid="unique-count"]');
const paragraphCount = document.querySelector(
  '[data-testid="paragraph-count"]',
);
const tokenLegend = document.querySelector("#token-legend");
const downloadSvg = document.querySelector("#download-svg");
const downloadJson = document.querySelector("#download-json");
let currentOutput;

passageInput.value = SAMPLE_TEXT;
updateCounters();
generate();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  generate();
});
passageInput.addEventListener("input", updateCounters);
levelsInput.addEventListener("input", updateCounters);
downloadSvg.addEventListener("click", () => {
  download(currentOutput.svg, "image/svg+xml", "prose-topo.svg");
});
downloadJson.addEventListener("click", () => {
  download(
    `${JSON.stringify(currentOutput.legend, null, 2)}\n`,
    "application/json",
    "prose-topo.json",
  );
});

function generate() {
  try {
    const generated = generateProseTopo(passageInput.value, {
      title: titleInput.value,
      theme: themeInput.value,
      levels: Number(levelsInput.value),
    });
    const parsed = new DOMParser().parseFromString(
      generated.svg,
      "image/svg+xml",
    );
    const parserError = parsed.querySelector("parsererror");
    if (parserError !== null) {
      throw new Error(parserError.textContent);
    }

    preview.replaceChildren(document.importNode(parsed.documentElement, true));
    currentOutput = generated;
    tokenCount.textContent = String(generated.legend.summary.tokens);
    uniqueCount.textContent = String(generated.legend.summary.uniqueTokens);
    paragraphCount.textContent = String(generated.legend.summary.paragraphs);
    renderTokenLegend(generated.legend.tokens);
    downloadSvg.disabled = false;
    downloadJson.disabled = false;
    status.textContent = `Generated ${generated.legend.summary.tokens} word peaks across ${generated.legend.levels.length} contours.`;
  } catch (error) {
    if (error instanceof InputError) {
      status.textContent = error.message;
      return;
    }
    throw error;
  }
}

function renderTokenLegend(tokens) {
  const byKey = new Map();
  for (const token of tokens) {
    if (!byKey.has(token.key)) byKey.set(token.key, token);
  }
  const highest = [...byKey.values()]
    .sort(
      (left, right) =>
        right.amplitude - left.amplitude || left.tokenIndex - right.tokenIndex,
    )
    .slice(0, 8);

  tokenLegend.replaceChildren(
    ...highest.map((token) => {
      const item = document.createElement("li");
      const word = document.createElement("span");
      const frequency = document.createElement("small");
      word.textContent = token.display;
      frequency.textContent = `×${token.frequency}`;
      item.append(word, frequency);
      return item;
    }),
  );
}

function updateCounters() {
  characterCount.textContent = `${Array.from(passageInput.value).length.toLocaleString("en-US")} / 100,000`;
  levelsOutput.textContent = levelsInput.value;
}

function download(content, type, filename) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
