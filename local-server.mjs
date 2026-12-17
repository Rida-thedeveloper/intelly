import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, extname, resolve, sep } from "node:path";
import handleWaitlist from "./api/waitlist.js";

const root = dirname(fileURLToPath(import.meta.url));
const port = Number.parseInt(process.env.PORT || "3000", 10);
const publicFiles = new Set([
  "/index.html",
  "/styles.css",
  "/app.js",
  "/privacy.html",
  "/terms.html",
  "/assets/owl-portrait.png",
  "/assets/owl-neutral.png",
  "/assets/owl-thinking.png",
  "/assets/owl-love.png",
  "/assets/owl-excited.png",
  "/assets/owl-whatsapp.png",
  "/assets/owl-gmail.png",
  "/assets/owl-linkedin.png",
  "/assets/owl-peek.png",
  "/assets/owl-intro.png",
  "/assets/owl-swoop.png",
  "/assets/owl-wave.png",
  "/assets/owl-idea.png",
  "/assets/owl-cool.png",
  "/assets/sheet-owl-greeting.png",
  "/assets/owl-footer-eyes.png",
  "/assets/owl-keyboard-peek.png",
  "/assets/sheet-owl-wink.png",
  "/assets/sheet-owl-reading.png",
  "/assets/sheet-owl-cool.png",
  "/assets/sheet-owl-sleepy.png",
  "/assets/sheet-owl-surprised.png",
  "/assets/sheet-owl-celebrate.png",
  "/assets/sheet-owl-idea.png",
  "/assets/sheet-owl-laptop.png",
  "/assets/sheet-owl-mug.png",
  "/assets/sheet-owl-curious.png",
  "/assets/sheet-owl-dance.png",
  "/assets/sheet-owl-banner.png",
  "/assets/sheet-owl-book.png",
  "/assets/sheet-owl-wings.png",
  "/assets/sheet-owl-calm.png",
  "/assets/sheet-owl-hearts.png",
  "/assets/sheet-owl-footer-thinker.png",
  "/assets/keyboard-colorways.png",
  "/assets/keyboard-midnight.png",
  "/assets/keyboard-pearl.png",
  "/assets/favicon.svg",
]);

const mimeTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
]);

function applySecurityHeaders(response) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  );
}

async function serveFile(request, response, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  const relativePath = decodedPath === "/" ? "/index.html" : decodedPath;
  if (!publicFiles.has(relativePath)) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    return;
  }
  const absolutePath = resolve(root, `.${relativePath}`);
  if (absolutePath !== root && !absolutePath.startsWith(`${root}${sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const details = await stat(absolutePath);
    if (!details.isFile()) throw new Error("Not a file.");
    const content = await readFile(absolutePath);
    const extension = extname(absolutePath).toLowerCase();
    response.statusCode = 200;
    response.setHeader("Content-Type", mimeTypes.get(extension) || "application/octet-stream");
    response.setHeader("Cache-Control", extension === ".html" ? "no-cache" : "public, max-age=3600");
    if (request.method === "HEAD") response.end();
    else response.end(content);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
  }
}

const server = createServer(async (request, response) => {
  applySecurityHeaders(response);
  let pathname;
  try {
    pathname = new URL(request.url || "/", "http://localhost").pathname;
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  if (pathname === "/api/waitlist") return handleWaitlist(request, response);
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end("Method not allowed");
    return;
  }

  return serveFile(request, response, pathname);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Intelly site available at http://localhost:${port}`);
});
