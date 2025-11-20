// file: src/controllers/authController.js
import { getRedirectUri } from "../services/fitbitService.js";
import fetch from "node-fetch";
import crypto from "crypto";
import { writeTokensFor, readTokensFor } from "../db/tokenStore.js";

const { FITBIT_CLIENT_ID, FITBIT_CLIENT_SECRET, FITBIT_SCOPES = "" } = process.env;

// allow localhost dev, Cloudflare tunnels, and *.pages.dev
const ALLOWED_REDIRECT_REGEX =
  /^https?:\/\/(localhost(:\d+)?|[a-z0-9-]+\.trycloudflare\.com|.*\.pages\.dev)(\/.*)?$/i;

// --- base64url helpers to carry state across redirect ---
function b64urlEncode(obj) {
  const s = JSON.stringify(obj);
  return Buffer.from(s).toString("base64url");
}
function b64urlDecode(str) {
  const s = Buffer.from(String(str), "base64url").toString("utf8");
  return JSON.parse(s);
}

// Ensure we always have a signed uid cookie (SameSite=None for cross-site)
function ensureUidCookie(req, res) {
  let uid = req.signedCookies?.uid;
  if (!uid) {
    uid = `anon-${crypto.randomBytes(8).toString("hex")}`;
    res.cookie("uid", uid, {
      httpOnly: true,
      sameSite: "None",
      secure: true,
      signed: true,
      maxAge: 30 * 24 * 3600 * 1000,
    });
  }
  return uid;
}

export const authController = {
  // GET /auth/fitbit/start?redirect=<frontend_url>
  startFitbit: (req, res) => {
    const redirect = (req.query.redirect || "").trim();
    if (!ALLOWED_REDIRECT_REGEX.test(redirect)) {
      return res.status(400).send("Invalid redirect URL");
    }

    const uid = ensureUidCookie(req, res);
    const state = b64urlEncode({ uid, redirect });

    const authorize = new URL("https://www.fitbit.com/oauth2/authorize");
    authorize.searchParams.set("response_type", "code");
    authorize.searchParams.set("client_id", FITBIT_CLIENT_ID);
    authorize.searchParams.set("redirect_uri", getRedirectUri());
    authorize.searchParams.set("scope", FITBIT_SCOPES);
    authorize.searchParams.set("state", state);

    res.redirect(authorize.toString());
  },

  // GET /fitbit/callback?code=...&state=...
  callback: async (req, res) => {
    const { code, state } = req.query;
    if (!code || !state) return res.status(400).send("Missing code/state");

    let parsed;
    try {
      parsed = b64urlDecode(state);
    } catch {
      return res.status(400).send("Bad state");
    }
    const { uid, redirect } = parsed || {};
    if (!uid || !redirect) return res.status(400).send("Bad state payload");

    // Re-set cookie (in case first attempt was blocked by browser)
    res.cookie("uid", uid, {
      httpOnly: true,
      sameSite: "None",
      secure: true,
      signed: true,
      maxAge: 30 * 24 * 3600 * 1000,
    });

    // Exchange code → tokens
    const basic = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString("base64");
    const tokenRes = await fetch("https://api.fitbit.com/oauth2/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: getRedirectUri(),
      }),
    });

    const json = await tokenRes.json();
    if (!tokenRes.ok) {
      return res.status(400).send(`Token error ${tokenRes.status}\n${JSON.stringify(json, null, 2)}`);
    }

    const expires_at = Math.floor(Date.now() / 1000) + (json.expires_in || 0);
    writeTokensFor(uid, {
      access_token: json.access_token,
      refresh_token: json.refresh_token,
      user_id: json.user_id,
      scope: json.scope,
      token_type: json.token_type,
      expires_at,
    });

    // Send user back to frontend with success flag
    const final = new URL(redirect);
    final.searchParams.set("linked", "1");
    res.redirect(final.toString());
  },

  // GET /auth/fitbit/linked  (use requireAuth)
  linked: (req, res) => {
    const t = readTokensFor(req.userId);
    res.json({ linked: !!t });
  },
};
