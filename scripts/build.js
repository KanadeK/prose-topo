import { chmod, copyFile, cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = path.join(projectRoot, "src");
const distributionRoot = path.join(projectRoot, "dist");
const siteOutput = path.join(distributionRoot, "site");

await rm(distributionRoot, { recursive: true, force: true });
await mkdir(distributionRoot, { recursive: true });
await cp(path.join(sourceRoot, "core"), path.join(distributionRoot, "core"), {
  recursive: true,
});
await copyFile(
  path.join(sourceRoot, "index.js"),
  path.join(distributionRoot, "index.js"),
);
await copyFile(
  path.join(sourceRoot, "cli.js"),
  path.join(distributionRoot, "cli.js"),
);
await chmod(path.join(distributionRoot, "cli.js"), 0o755);

await mkdir(path.join(siteOutput, "lib"), { recursive: true });
await cp(path.join(sourceRoot, "core"), path.join(siteOutput, "lib", "core"), {
  recursive: true,
});
await copyFile(
  path.join(sourceRoot, "index.js"),
  path.join(siteOutput, "lib", "index.js"),
);
for (const filename of ["index.html", "styles.css", "app.js"]) {
  await copyFile(
    path.join(projectRoot, "site", filename),
    path.join(siteOutput, filename),
  );
}

const sample = await readFile(
  path.join(projectRoot, "examples", "prose-topo-sample.txt"),
  "utf8",
);
await writeFile(
  path.join(siteOutput, "sample.js"),
  `export const SAMPLE_TEXT = ${JSON.stringify(sample)};\n`,
  "utf8",
);

process.stdout.write(`Built ${path.relative(projectRoot, distributionRoot)}\n`);
