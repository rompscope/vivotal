import fetch from "node-fetch";
import { readTokensFor, writeTokensFor } from "../db/tokenStore.js";

const {
  BASE_URL,
  FITBIT_CLIENT_ID,
  FITBIT_CLIENT_SECRET,
} = process.env;

const refreshLocks = new Map(); // userId -> Promise

export function getRedirectUri() {
  return `${BASE_URL}/fitbit/callback`;
}

async function ensureAccessTokenFor(userId) {
  const t = readTokensFor(userId);
  if (!t) return null;

  const now = Math.floor(Date.now() / 1000);
  if (t.expires_at && t.expires_at - now > 60) return t.access_token;

  if (refreshLocks.has(userId)) {
    await refreshLocks.get(userId);
    const after = readTokensFor(userId);
    return after?.access_token || null;
  }

  const p = (async () => {
    const basic = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString("base64");
    const resp = await fetch("https://api.fitbit.com/oauth2/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: t.refresh_token,
      }),
    });

    const bodyText = await resp.text();
    let json;
    try { json = bodyText ? JSON.parse(bodyText) : {}; } catch { json = { raw: bodyText }; }

    if (!resp.ok) {
      if (resp.status === 409) return; // concurrent refresh
      if (resp.status === 400 || resp.status === 401) {
        writeTokensFor(userId, null);
      }
      throw new Error(`refresh failed ${resp.status} ${JSON.stringify(json)}`);
    }

    const expires_at = Math.floor(Date.now() / 1000) + (json.expires_in || 0);
    writeTokensFor(userId, {
      access_token: json.access_token,
      refresh_token: json.refresh_token || t.refresh_token,
      user_id: json.user_id || t.user_id,
      scope: json.scope,
      token_type: json.token_type,
      expires_at,
    });
  })().finally(() => refreshLocks.delete(userId));

  refreshLocks.set(userId, p);
  await p;
  const after = readTokensFor(userId);
  return after?.access_token || null;
}

export async function fitbitUserGet(userId, path) {
  const token = await ensureAccessTokenFor(userId);
  if (!token) throw new Error("Fitbit not linked");
  const r = await fetch(`https://api.fitbit.com${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const txt = await r.text();
  if (!r.ok) throw new Error(`Fitbit ${r.status} on ${path}: ${txt}`);
  return txt ? JSON.parse(txt) : {};
}

// Helper to normalize Fitbit date inputs like "today"
export function resolveFitbitDate(dateParam) {
  if (!dateParam || dateParam === "today") {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  }
  return dateParam;
}
