import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json"
};

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const resolved = path.resolve(ROOT, `.${decoded}`);
  if (!resolved.startsWith(ROOT)) return null;
  return resolved;
}

async function statFile(target) {
  try {
    const info = await fs.stat(target);
    return info.isFile() ? info : null;
  } catch {
    return null;
  }
}

const server = http.createServer(async (request, response) => {
  try {
    let target = safePath(request.url || "/");
    if (!target) {
      response.writeHead(400).end("Bad request");
      return;
    }

    let info = await statFile(target);
    if (info && target.endsWith(path.sep)) {
      target = path.join(target, "index.html");
      info = await statFile(target);
    }
    if (!info && !path.extname(target)) {
      target = path.join(target, "index.html");
      info = await statFile(target);
    }
    if (!info && path.extname(target) === "") {
      target = path.join(target, "index.html");
      info = await statFile(target);
    }

    if (!info) {
      const notFound = path.join(ROOT, "404.html");
      const body = await fs.readFile(notFound).catch(() => "404 — Not found");
      response.writeHead(404, { "content-type": "text/html; charset=utf-8" }).end(body);
      return;
    }

    const ext = path.extname(target).toLowerCase();
    const body = await fs.readFile(target);
    response.writeHead(200, {
      "content-type": MIME[ext] || "application/octet-stream",
      "cache-control": ext === ".html" ? "no-cache" : "public, max-age=300"
    });
    response.end(body);
  } catch (error) {
    response.writeHead(500, { "content-type": "text/plain; charset=utf-8" }).end(`Server error: ${error.message}`);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Noor News preview: http://${HOST}:${PORT}/`);
  console.log(`Serving: ${ROOT}`);
});
