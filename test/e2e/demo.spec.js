import { expect, test } from "@playwright/test";

test("renders, regenerates safely, and makes no external requests", async ({
  page,
}) => {
  const errors = [];
  const requests = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => requests.push(request.url()));

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Write a landscape." }),
  ).toBeVisible();
  await expect(page.locator("#map-preview svg")).toBeVisible();
  expect(await page.locator("#map-preview path").count()).toBeGreaterThan(3);
  await expect(page.getByTestId("token-count")).not.toHaveText("0");

  await page.getByLabel("Map title").fill('<img src=x onerror="alert(1)">');
  await page
    .getByLabel("Passage")
    .fill('ridge <script>alert("x")</script> 河流 river river');
  await page.getByLabel("Theme").selectOption("night");
  await page.getByLabel("Contour levels").fill("6");
  await page.getByRole("button", { name: "Generate map" }).click();

  await expect(page.locator("#map-preview svg")).toBeVisible();
  await expect(page.locator("#map-preview script")).toHaveCount(0);
  await expect(page.locator("#map-preview img")).toHaveCount(0);
  await expect(page.locator("#generation-status")).toContainText("Generated");
  expect(errors).toEqual([]);
  expect(requests.every((url) => url.startsWith("http://127.0.0.1:4173/"))).toBe(
    true,
  );
});

test("downloads the exact generated SVG and traceable JSON", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Passage").fill("River river meets moonlight. 月光照着河流。");
  await page.getByRole("button", { name: "Generate map" }).click();

  const svgDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download SVG" }).click();
  const svgDownload = await svgDownloadPromise;
  expect(svgDownload.suggestedFilename()).toBe("prose-topo.svg");
  const svg = await streamToText(await svgDownload.createReadStream());
  expect(svg).toMatch(/^<svg /);

  const jsonDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download JSON" }).click();
  const jsonDownload = await jsonDownloadPromise;
  const legend = JSON.parse(
    await streamToText(await jsonDownload.createReadStream()),
  );
  expect(legend.tokens.some((token) => token.key === "river")).toBe(true);
  expect(legend.tokens.some((token) => token.display.includes("月"))).toBe(true);
});

for (const width of [320, 768, 1440]) {
  test(`has no horizontal page overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  });
}

async function streamToText(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}
