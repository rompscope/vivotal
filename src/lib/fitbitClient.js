import fetch from "node-fetch";
import { cfg } from "../config/env.js";

export function fitbitAuthUrl(state) {
  const url = new URL("https://www.fitbit.com/oauth2/authorize");
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", cfg.FITBIT_CLIENT_ID);
  url.searchParams.set("redirect_uri", `${cfg.BASE_URL}/fitbit/callback`);
  url.searchParams.set("scope", cfg.FITBIT_SCOPES);
  url.searchParams.set("state", state);
  return url.toString();
}

export async function tokenRequest(body) {
  const basic = Buffer.from(`${cfg.FITBIT_CLIENT_ID}:${cfg.FITBIT_CLIENT_SECRET}`).toString("base64");
  const res = await fetch("https://api.fitbit.com/oauth2/token", {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });
  const txt = await res.text();
  const json = txt ? JSON.parse(txt) : {};
  if (!res.ok) throw new Error(`fitbit token ${res.status} ${txt}`);
  return json;
}

export async function apiGet(path, accessToken) {
  const res = await fetch(`https://api.fitbit.com${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const txt = await res.text();
  const json = txt ? JSON.parse(txt) : {};
  if (!res.ok) throw new Error(`Fitbit ${res.status} on ${path}: ${txt}`);
  return json;
}