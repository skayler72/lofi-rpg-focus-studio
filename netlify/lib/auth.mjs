// Shared helpers for the API functions: who is calling, and JSON responses.
//
// The browser logs in with Netlify Identity and sends its access token as
// "Authorization: Bearer <token>". We never trust what the token *says* on its own:
// we ask Netlify Identity's /user endpoint whether it is valid, which is the same check
// Netlify's official @netlify/identity package does on the server.

const TOKEN_CACHE_MS = 60_000;
const TOKEN_CACHE_MAX = 500;
const tokenCache = new Map(); // token -> { user, until }

export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Identity lives on the same site the request came to. IDENTITY_URL can point local
// development (netlify dev) at the deployed site's Identity instead.
function identityUrlFor(req) {
  if (process.env.IDENTITY_URL) return process.env.IDENTITY_URL.replace(/\/$/, "");
  return new URL("/.netlify/identity", req.url).href;
}

export async function requireUser(req) {
  const header = req.headers.get("authorization") || "";
  const match = header.match(/^Bearer\s+([A-Za-z0-9\-_.]+)$/);
  if (!match) throw new HttpError(401, "Please log in.");
  const token = match[1];

  const cached = tokenCache.get(token);
  if (cached && cached.until > Date.now()) return cached.user;

  let res;
  try {
    res = await fetch(`${identityUrlFor(req)}/user`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000)
    });
  } catch (e) {
    throw new HttpError(503, "Couldn't reach the login service. Try again in a moment.");
  }
  if (res.status === 401 || res.status === 403) throw new HttpError(401, "Your login has expired. Please log in again.");
  if (!res.ok) throw new HttpError(503, "The login service had a problem. Try again in a moment.");

  const data = await res.json();
  if (!data || typeof data.id !== "string" || !data.id) throw new HttpError(401, "Please log in.");
  const user = { id: data.id, email: data.email || "" };

  if (tokenCache.size >= TOKEN_CACHE_MAX) tokenCache.delete(tokenCache.keys().next().value);
  tokenCache.set(token, { user, until: Date.now() + TOKEN_CACHE_MS });
  return user;
}

export async function readJson(req, maxBytes) {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "That's too much data to save at once.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "The request wasn't valid JSON.");
  }
}

// Wraps a handler so thrown HttpErrors become clean JSON responses and anything
// unexpected is logged without leaking details to the browser.
export function handler(fn) {
  return async (req, context) => {
    try {
      return await fn(req, context);
    } catch (e) {
      if (e instanceof HttpError) return json(e.status, { error: e.message });
      console.error(e);
      return json(500, { error: "Something went wrong on our side. Your progress is still saved on this device." });
    }
  };
}
