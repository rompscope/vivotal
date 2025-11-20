import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { fitbitController as c } from "../controllers/fitbitController.js";

const r = Router();

// Profile & activity
r.get("/api/profile", requireAuth, c.profile);
r.get("/api/activity/daily", requireAuth, c.activityDaily);

// HR
r.get("/api/heartrate", requireAuth, c.hrDaily);
r.get("/api/heartrate/intraday", requireAuth, c.hrIntraday);

// SpO2
r.get("/api/spo2", requireAuth, c.spo2Daily);
r.get("/api/spo2/intraday", requireAuth, c.spo2Intraday);

// Breathing rate
r.get("/api/breathing-rate", requireAuth, c.brDaily);
r.get("/api/breathing-rate/intraday", requireAuth, c.brIntraday);

// Temperature
r.get("/api/temperature/skin", requireAuth, c.skinTemp);
r.get("/api/temperature/core", requireAuth, c.coreTemp);

// Sleep
r.get("/api/sleep", requireAuth, c.sleepDaily);

export default r;
