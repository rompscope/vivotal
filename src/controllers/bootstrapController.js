import { cached } from "../utils/cache.js";
import { fitbitUserGet } from "../services/fitbitService.js";
import { resolveFitbitDate } from "../utils/date.js";

export const bootstrapController = {
  full: async (req, res) => {
    try {
      const d = resolveFitbitDate(req.query.date);

      const [profile, activity, hr, spo2, br, skin, sleep] = await Promise.all([
        cached(`${req.userId}:/1/user/-/profile.json`,            10*60*1000, () => fitbitUserGet(req.userId, "/1/user/-/profile.json")),
        cached(`${req.userId}:/act/${d}`,                           3*60*1000,  () => fitbitUserGet(req.userId, `/1/user/-/activities/date/${d}.json`)),
        cached(`${req.userId}:/hr/${d}`,                            3*60*1000,  () => fitbitUserGet(req.userId, `/1/user/-/activities/heart/date/${d}/1d.json`)),
        cached(`${req.userId}:/spo2/${d}`,                         10*60*1000, () => fitbitUserGet(req.userId, `/1/user/-/spo2/date/${d}.json`)),
        cached(`${req.userId}:/br/${d}`,                           10*60*1000, () => fitbitUserGet(req.userId, `/1/user/-/br/date/${d}.json`)),
        cached(`${req.userId}:/skin/${d}`,                         10*60*1000, () => fitbitUserGet(req.userId, `/1/user/-/temp/skin/date/${d}.json`)),
        cached(`${req.userId}:/sleep/${d}`,                        15*60*1000, () => fitbitUserGet(req.userId, `/1.2/user/-/sleep/date/${d}.json`)),
      ]);

      res.json({ profile, activity, hr, spo2, br, skin, sleep });
    } catch (e) { res.status(500).json({ error: String(e) }); }
  },
};
