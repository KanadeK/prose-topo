import { readFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";

const host = "127.0.0.1";
const port = 4173;
const root = path.resolve("dist/site");
const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml; charset=utf-8"],
]);

http
  .createServer(async (request, response) => {
    const url = new URL(request.url, `http://${host}:${port}`);
    const pathname =
      url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
    const filePath = path.resolve(root, `.${pathname}`);
    if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
      response.writeHead(403).end("Forbidden");
      return;
    }

    try {
      const body = await readFile(filePath);
      response.writeHead(200, {
        "Content-Type":
          contentTypes.get(path.extname(filePath)) ??
          "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
      });
      response.end(body);
    } catch (error) {
      if (error.code === "ENOENT") {
        response.writeHead(404).end("Not found");
        return;
      }
      throw error;
    }
  })
  .listen(port, host, () => {
    process.stdout.write(`ProseTopo preview: http://${host}:${port}\n`);
  });
