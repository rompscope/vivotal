// src/controllers/summaryController.js
import { fitbitUserGet } from "../services/fitbitService.js";
import { resolveFitbitDate } from "../utils/date.js";

export const summaryController = {
  allData: async (req, res) => {
    try {
      const date = resolveFitbitDate(req.query.date);
      const uid = req.userId;

      const [profile, activity, heart, spo2, br, skin, sleep] = await Promise.all([
        fitbitUserGet(uid, `/1/user/-/profile.json`),
        fitbitUserGet(uid, `/1/user/-/activities/date/${date}.json`),
        fitbitUserGet(uid, `/1/user/-/activities/heart/date/${date}/1d.json`),
        fitbitUserGet(uid, `/1/user/-/spo2/date/${date}.json`).catch(() => null),
        fitbitUserGet(uid, `/1/user/-/br/date/${date}.json`).catch(() => null),
        fitbitUserGet(uid, `/1/user/-/temp/skin/date/${date}.json`).catch(() => null),
        fitbitUserGet(uid, `/1.2/user/-/sleep/date/${date}.json`).catch(() => null),
      ]);

      res.json({
        date,
        profile: profile?.user ?? null,
        activity: activity?.summary ?? null,
        heart: heart?.["activities-heart"] ?? null,
        spo2: spo2?.spo2 ?? null,
        breathingRate: br?.br ?? null,
        skinTemp: skin?.tempSkin ?? null,
        sleep: sleep?.sleep ?? null,
      });
    } catch (e) {
      res.status(500).json({ error: String(e) });
    }
  },
};
