/*import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { requireAuth } from "./middleware/requireAuth.js";
import authRoutes from "./routes/authRoutes.js";
import summaryRoutes from "./routes/summary.js";  // <-- add this line

const app = express();
app.use("/auth", authRoutes);
app.set("trust proxy", 1); // important behind Cloudflare/any proxy
app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET || "dev-secret"));

const ALLOWED_ORIGIN_REGEX =
  /^https?:\/\/(localhost(:\d+)?|[a-z0-9-]+\.trycloudflare\.com)$/i;

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || ALLOWED_ORIGIN_REGEX.test(origin)) return cb(null, true);
      cb(new Error(`CORS blocked for ${origin}`));
    },
    credentials: true,
  })
);

// --- routes ---
app.post("/auth/login-demo", (req, res) => {
  res.cookie("uid", "user-123", {
    httpOnly: true,
    sameSite: "None",
    secure: true,
    signed: true,
    maxAge: 30 * 24 * 3600 * 1000,
  });
  res.json({ ok: true, userId: "user-123" });
});
app.use("/api", summaryRoutes);
// ✅ requireAuth is now defined & imported
app.get("/auth/status", requireAuth, (req, res) => {
  res.json({ userId: req.userId });
});

// optional debug
app.get("/debug/cookies", (req, res) => {
  res.json({ signed: req.signedCookies, plain: req.cookies });
});

export default app;
*/
// src/app.js
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import apiRouter from "./routes/api.js";
import historyRouter from "./routes/history.js";
import hrRouter from "./routes/hr.js";
const app = express();
// Catch old callback path and forward to the right one
app.get("/fitbit/callback", (req, res) => {
  const code = req.query.code || "";
  const state = req.query.state || "";
  const url = `/auth/fitbit/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`;
  return res.redirect(302, url);
});

app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET || "dev-secret"));

app.use(cors({
  origin(origin, cb) {
    // allow localhost + trycloudflare
    if (!origin) return cb(null, true);
    const ok = /^https?:\/\/(localhost(:\d+)?|[a-z0-9-]+\.trycloudflare\.com)$/i.test(origin);
    return ok ? cb(null, true) : cb(new Error(`CORS blocked for origin ${origin}`));
  },
  credentials: true,
}));


app.use("/api/history", historyRouter);
app.use("/api/hr", hrRouter);   // for the live chart

// health check
app.get("/health", (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// 👉 MOUNT AUTH ROUTES HERE
app.use("/auth", authRoutes);
app.use("/api", apiRouter);     // → /api/profile, /api/activity/daily, etc.


export default app;
