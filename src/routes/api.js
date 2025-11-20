// src/routes/api.js
import { Router } from "express";
import requireAuth from "../middleware/requireAuth.js";
import { fitbitUserGet, resolveFitbitDate } from "../services/fitbitService.js";

const router = Router();

// GET /api/heartrate/intraday?date=YYYY-MM-DD&res=1min|1sec
// Normalized response: { hr: [{ ts: "2025-11-13T12:34:00+05:30", bpm: 82 }], source: "intraday|daily|none" }
router.get("/heartrate/intraday", requireAuth, async (req, res) => {
  try {
    const date = (req.query.date || new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }));
    const reso = (req.query.res || "1min"); // 1sec requires special access
    // Fitbit path
    const path = `/1/user/-/activities/heart/date/${date}/1d/${reso}.json`;

    // fetch intraday
    let j;
    try {
      j = await fitbitUserGet(req.userId, path);  // your fitbitService helper
    } catch (e) {
      // If you see 403 here, your app likely lacks intraday access.
      // We'll fall back to daily resting.
      if (!String(e).includes("403")) throw e;
    }

    // normalize
    const out = { hr: [], source: "none" };
    const ds = j?.["activities-heart-intraday"]?.dataset || [];
    if (Array.isArray(ds) && ds.length) {
      // Fitbit gives local time strings like "HH:mm:ss"; we'll combine with date (IST)
      out.hr = ds.map(d => ({
        ts: `${date}T${d.time}+05:30`, // quick IST stamp (works because date is already IST)
        bpm: d.value
      }));
      out.source = "intraday";
      return res.json(out);
    }

    // Fallback: daily resting HR as a flat line (still lets your chart show something)
    const daily = await fitbitUserGet(req.userId, `/1/user/-/activities/heart/date/${date}/1d.json`);
    const resting = daily?.["activities-heart"]?.[0]?.value?.restingHeartRate || null;
    if (resting) {
      // create 12 flat samples across the day
      const samples = [];
      for (let h = 0; h < 24; h += 2) {
        const hh = String(h).padStart(2, "0");
        samples.push({ ts: `${date}T${hh}:00:00+05:30`, bpm: resting });
      }
      out.hr = samples;
      out.source = "daily";
    }
    return res.json(out);
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});


router.get("/profile", requireAuth, async (req, res) => {
  try {
    const j = await fitbitUserGet(req.userId, "/1/user/-/profile.json");
    res.json(j);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

router.get("/activity/daily", requireAuth, async (req, res) => {
  try {
    const d = resolveFitbitDate(req.query.date);
    const j = await fitbitUserGet(req.userId, `/1/user/-/activities/date/${d}.json`);
    res.json(j);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

router.get("/heartrate", requireAuth, async (req, res) => {
  try {
    const d = resolveFitbitDate(req.query.date);
    const j = await fitbitUserGet(req.userId, `/1/user/-/activities/heart/date/${d}/1d.json`);
    res.json(j);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

router.get("/spo2", requireAuth, async (req, res) => {
  try {
    const d = resolveFitbitDate(req.query.date);
    const j = await fitbitUserGet(req.userId, `/1/user/-/spo2/date/${d}.json`);
    res.json(j);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

router.get("/breathing-rate", requireAuth, async (req, res) => {
  try {
    const d = resolveFitbitDate(req.query.date);
    const j = await fitbitUserGet(req.userId, `/1/user/-/br/date/${d}.json`);
    res.json(j);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

router.get("/temperature/skin", requireAuth, async (req, res) => {
  try {
    const d = resolveFitbitDate(req.query.date);
    const j = await fitbitUserGet(req.userId, `/1/user/-/temp/skin/date/${d}.json`);
    res.json(j);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

export default router;
