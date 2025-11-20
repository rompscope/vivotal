/*import { getRedirectUri } from "../services/fitbitService.js";
import fetch from "node-fetch";
import { writeTokensFor, readTokensFor } from "../db/tokenStore.js";

const {
  FITBIT_CLIENT_ID, FITBIT_CLIENT_SECRET,
  FRONTEND_AFTER_LINK = "http://localhost:4000/linked",
} = process.env;

export const authController = {
  loginDemo: (req, res) => {
    res.cookie("uid", "user-123", {
      httpOnly: true, sameSite: "None", secure: true, signed: true,
      maxAge: 30 * 24 * 3600 * 1000,
    });
    res.json({ ok: true, userId: "user-123" });
  },

  status: (req, res) => {
    res.json({ userId: req.userId });
  },

  startFitbit: (req, res) => {
    const redirect_uri = getRedirectUri();
    const url = new URL("https://www.fitbit.com/oauth2/authorize");
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", FITBIT_CLIENT_ID);
    url.searchParams.set("redirect_uri", redirect_uri);
    url.searchParams.set("scope", process.env.FITBIT_SCOPES || "");
    url.searchParams.set("state", req.userId);
    res.redirect(url.toString());
  },

  callback: async (req, res) => {
    const { code, state } = req.query;
    if (!code || !state) return res.status(400).send("Missing code/state");
    const redirect_uri = getRedirectUri();
    const basic = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString("base64");

    const resp = await fetch("https://api.fitbit.com/oauth2/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri }),
    });
    const json = await resp.json();
    if (!resp.ok) return res.status(400).send(`Token error ${resp.status}\n${JSON.stringify(json, null, 2)}`);

    const expires_at = Math.floor(Date.now() / 1000) + (json.expires_in || 0);
    writeTokensFor(state, {
      access_token: json.access_token,
      refresh_token: json.refresh_token,
      user_id: json.user_id,
      scope: json.scope,
      token_type: json.token_type,
      expires_at,
    });
    res.redirect(FRONTEND_AFTER_LINK);
  },

  linked: (req, res) => {
    const t = readTokensFor(req.userId);
    res.json({ linked: !!t });
  },
};
*/
// src/controllers/authController.js
import fetch from "node-fetch";
import { getRedirectUri } from "../services/fitbitService.js";
import { getOrInitUserId } from "../services/sessionService.js";
import { writeTokensFor, readTokensFor } from "../db/tokenStore.js";

const {
  FITBIT_CLIENT_ID, FITBIT_CLIENT_SECRET,
  FRONTEND_AFTER_LINK = "http://localhost:4000/linked",
  FITBIT_SCOPES = "profile activity heartrate sleep oxygen_saturation respiratory_rate temperature",
} = process.env;

export const authController = {
  // Single URL to begin Fitbit login from frontend:
  // GET /auth/fitbit/start?redirect=<optional front-end url>
  startFitbit: (req, res) => {
    const uid = getOrInitUserId(req, res);

    // Remember where to send the browser after callback
    const frontAfter = req.query.redirect || FRONTEND_AFTER_LINK;
    res.cookie("after_link", frontAfter, {
      httpOnly: true,
      sameSite: "None",
      secure: true,
      signed: true,
      maxAge: 10 * 60 * 1000, // 10 min
    });

    const redirect_uri = getRedirectUri();
    const url = new URL("https://www.fitbit.com/oauth2/authorize");
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", FITBIT_CLIENT_ID);
    url.searchParams.set("redirect_uri", redirect_uri);
    url.searchParams.set("scope", FITBIT_SCOPES);
    url.searchParams.set("state", uid);

    res.redirect(url.toString());
  },

  // OAuth callback from Fitbit
  callback: async (req, res) => {
    const { code, state } = req.query; // state is our uid
    if (!code || !state) return res.status(400).send("Missing code/state");

    // keep the uid cookie consistent
    if (!req.signedCookies?.uid || req.signedCookies.uid !== state) {
      res.cookie("uid", state, {
        httpOnly: true, sameSite: "None", secure: true, signed: true,
        maxAge: 30 * 24 * 3600 * 1000,
      });
    }

    const redirect_uri = getRedirectUri();
    const basic = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString("base64");

    const resp = await fetch("https://api.fitbit.com/oauth2/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri }),
    });
    const json = await resp.json();
    if (!resp.ok) return res.status(400).send(`Token error ${resp.status}\n${JSON.stringify(json, null, 2)}`);

    const expires_at = Math.floor(Date.now() / 1000) + (json.expires_in || 0);
    writeTokensFor(state, {
      access_token: json.access_token,
      refresh_token: json.refresh_token,
      user_id: json.user_id,
      scope: json.scope,
      token_type: json.token_type,
      expires_at,
    });

    const go = req.signedCookies?.after_link || FRONTEND_AFTER_LINK;
    res.clearCookie("after_link");
    // You can include a status in the query for the UI:
    res.redirect(`${go}?linked=1`);
  },

  // tiny probe for frontend to know if tokens exist
  linked: (req, res) => {
    const t = readTokensFor(req.userId);
    res.json({ linked: !!t });
  },
};
