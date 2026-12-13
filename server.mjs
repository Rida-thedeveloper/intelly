import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, extname, resolve, sep } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const port = Number.parseInt(process.env.PORT || "3000", 10);
const maxBodyBytes = 8 * 1024;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u;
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

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(JSON.stringify(body));
}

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

async function readJsonBody(request) {
  const declaredLength = Number(request.headers["content-length"] || 0);
  if (declaredLength > maxBodyBytes) throw Object.assign(new Error("Request body is too large."), { status: 413 });

  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBodyBytes) throw Object.assign(new Error("Request body is too large."), { status: 413 });
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw Object.assign(new Error("Send a valid JSON request."), { status: 400 });
  }
}

function sameOriginRequest(request) {
  const origin = request.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.host;
  } catch {
    return false;
  }
}

async function handleWaitlist(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return sendJson(response, 405, { error: "Method not allowed." });
  }
  if (!sameOriginRequest(request)) return sendJson(response, 403, { error: "Request origin was not accepted." });
  if (!String(request.headers["content-type"] || "").toLowerCase().startsWith("application/json")) {
    return sendJson(response, 415, { error: "Send the form as JSON." });
  }

  let form;
  try {
    form = await readJsonBody(request);
  } catch (error) {
    return sendJson(response, error.status || 400, { error: error.message });
  }

  if (!form || typeof form !== "object" || Array.isArray(form)) {
    return sendJson(response, 400, { error: "Send a valid sign-up form." });
  }

  const email = typeof form.email === "string" ? form.email.trim().toLowerCase() : "";
  const name = typeof form.name === "string" ? form.name.trim() : "";
  if (name.length > 100) return sendJson(response, 400, { field: "name", message: "Keep your name under 100 characters." });
  if (!email || email.length > 254 || !emailPattern.test(email)) {
    return sendJson(response, 400, { field: "email", message: "Enter a valid email address." });
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !serviceRoleKey) {
    return sendJson(response, 503, { error: "Waitlist storage is not configured." });
  }

  let endpoint;
  try {
    endpoint = new URL("/rest/v1/waitlist", supabaseUrl);
    if (endpoint.protocol !== "https:") throw new Error("Supabase URL must use HTTPS.");
  } catch {
    return sendJson(response, 503, { error: "Waitlist storage is not configured." });
  }

  try {
    const result = await fetch(endpoint, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ name: name || null, email }),
      signal: AbortSignal.timeout(10_000),
    });

    if (result.status === 409) {
      return sendJson(response, 409, { error: "This email is already on the waitlist." });
    }
    if (!result.ok) {
      console.error("Waitlist storage returned HTTP", result.status);
      return sendJson(response, 502, { error: "Waitlist storage could not save this sign-up." });
    }

    return sendJson(response, 201, { stored: true });
  } catch {
    console.error("Waitlist storage could not be reached.");
    return sendJson(response, 502, { error: "Waitlist storage could not be reached." });
  }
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
