// src/security/requireAuth.js
export function requireAuth(req, res, next) {
  const userId = req.signedCookies?.uid;
  if (!userId) return res.status(401).json({ error: "Not logged in" });
  req.userId = userId;
  next();
}

// for lightweight checks (e.g., /auth/fitbit/linked)
export function requireAuthSoft(req, _res, next) {
  const userId = req.signedCookies?.uid;
  if (userId) req.userId = userId;
  next();
}
