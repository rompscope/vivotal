// src/services/sessionService.js
import crypto from "crypto";

export function getOrInitUserId(req, res) {
  // If you already have a cookie-based auth (signed), reuse it:
  const existing = req.signedCookies?.uid;
  if (existing) return existing;

  // allow uid from query if you want to pass from your app (optional)
  if (req.query?.uid) {
    const uid = String(req.query.uid);
    res.cookie("uid", uid, {
      httpOnly: true,
      sameSite: "None",
      secure: true,
      signed: true,
      maxAge: 30 * 24 * 3600 * 1000,
    });
    return uid;
  }

  // else mint a temporary uid and set cookie
  const uid = "anon-" + crypto.randomBytes(8).toString("hex");
  res.cookie("uid", uid, {
    httpOnly: true,
    sameSite: "None",
    secure: true,
    signed: true,
    maxAge: 30 * 24 * 3600 * 1000,
  });
  return uid;
}
