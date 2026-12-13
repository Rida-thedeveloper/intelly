const maxBodyBytes = 8 * 1024;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u;

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
  if (request.body !== undefined) {
    if (typeof request.body === "string") {
      try {
        return JSON.parse(request.body);
      } catch {
        throw Object.assign(new Error("Send a valid JSON request."), { status: 400 });
      }
    }
    return request.body;
  }

  const declaredLength = Number(request.headers["content-length"] || 0);
  if (declaredLength > maxBodyBytes) {
    throw Object.assign(new Error("Request body is too large."), { status: 413 });
  }

  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBodyBytes) {
      throw Object.assign(new Error("Request body is too large."), { status: 413 });
    }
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
    const host = request.headers["x-forwarded-host"] || request.headers.host;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export default async function handleWaitlist(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return sendJson(response, 405, { error: "Method not allowed." });
  }
  if (!sameOriginRequest(request)) {
    return sendJson(response, 403, { error: "Request origin was not accepted." });
  }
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
  if (name.length > 100) {
    return sendJson(response, 400, { field: "name", message: "Keep your name under 100 characters." });
  }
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
