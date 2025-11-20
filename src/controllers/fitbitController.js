import { fitbitUserGet } from "../services/fitbitService.js";
import { cached } from "../utils/cache.js";
import { resolveFitbitDate } from "../utils/date.js";

// TTLs (ms)
const TTL = {
  profile: 10 * 60 * 1000,
  activity: 3 * 60 * 1000,
  hr: 3 * 60 * 1000,
  hrIntraday: 30 * 1000,
  spo2: 10 * 60 * 1000,
  spo2Intraday: 5 * 60 * 1000,
  br: 10 * 60 * 1000,
  brIntraday: 5 * 60 * 1000,
  skin: 10 * 60 * 1000,
  core: 10 * 60 * 1000,
  sleep: 15 * 60 * 1000,
};

export const fitbitController = {
  profile: async (req, res) => {
    try {
      const data = await cached(
        `${req.userId}:/1/user/-/profile.json`,
        TTL.profile,
        () => fitbitUserGet(req.userId, "/1/user/-/profile.json")
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  activityDaily: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1/user/-/activities/date/${d}.json`,
        TTL.activity,
        () => fitbitUserGet(req.userId, `/1/user/-/activities/date/${d}.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  hrDaily: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1/user/-/activities/heart/date/${d}/1d.json`,
        TTL.hr,
        () => fitbitUserGet(req.userId, `/1/user/-/activities/heart/date/${d}/1d.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  hrIntraday: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1/user/-/activities/heart/date/${d}/1d/1sec.json`,
        TTL.hrIntraday,
        () => fitbitUserGet(req.userId, `/1/user/-/activities/heart/date/${d}/1d/1sec.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  spo2Daily: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1/user/-/spo2/date/${d}.json`,
        TTL.spo2,
        () => fitbitUserGet(req.userId, `/1/user/-/spo2/date/${d}.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  spo2Intraday: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1/user/-/spo2/date/${d}/all.json`,
        TTL.spo2Intraday,
        () => fitbitUserGet(req.userId, `/1/user/-/spo2/date/${d}/all.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  brDaily: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1/user/-/br/date/${d}.json`,
        TTL.br,
        () => fitbitUserGet(req.userId, `/1/user/-/br/date/${d}.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  brIntraday: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1/user/-/br/date/${d}/all.json`,
        TTL.brIntraday,
        () => fitbitUserGet(req.userId, `/1/user/-/br/date/${d}/all.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  skinTemp: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1/user/-/temp/skin/date/${d}.json`,
        TTL.skin,
        () => fitbitUserGet(req.userId, `/1/user/-/temp/skin/date/${d}.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  coreTemp: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1/user/-/temp/core/date/${d}.json`,
        TTL.core,
        () => fitbitUserGet(req.userId, `/1/user/-/temp/core/date/${d}.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },

  sleepDaily: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);
      const data = await cached(
        `${req.userId}:/1.2/user/-/sleep/date/${d}.json`,
        TTL.sleep,
        () => fitbitUserGet(req.userId, `/1.2/user/-/sleep/date/${d}.json`)
      );
      res.json(data);
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },
};
