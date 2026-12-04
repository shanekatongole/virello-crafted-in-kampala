import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { serve } from "srvx/node";
import app from "./dist/server/server.js";

const clientDir = join(process.cwd(), "dist", "client") + sep;
const mimeTypes = {
  ".css": "text/css",
  ".html": "text/html",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mjs": "text/javascript",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
  ".webm": "video/webm",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

serve({
  port: Number(process.env.PORT || 3000),
  fetch: async (request) => {
    if (request.method === "GET" || request.method === "HEAD") {
      const pathname = new URL(request.url).pathname;
      const relativePath = normalize(decodeURIComponent(pathname)).replace(/^[/\\]+/, "");
      const filePath = join(clientDir, relativePath);

      if (filePath.startsWith(clientDir)) {
        const fileStat = await stat(filePath).catch(() => null);
        if (fileStat?.isFile()) {
          const headers = new Headers({
            "content-length": String(fileStat.size),
            "content-type": mimeTypes[extname(filePath)] || "application/octet-stream",
          });
          if (request.method === "HEAD") return new Response(null, { headers });
          return new Response(createReadStream(filePath), { headers });
        }
      }
    }

    return app.fetch(request);
  },
});
