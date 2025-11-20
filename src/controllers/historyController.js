// src/controllers/historyController.js
import { prisma } from "../db/prismaClient.js";

/**
 * /api/history/daily?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns rows with: date, steps, caloriesOut, floors, azmTotalMin, restingBpm, spo2Avg, brRate, skinRel
 */
export async function dailyHistory(req, res) {
  try {
    const { from, to } = req.query;
    if (!from || !to) return res.status(400).json({ error: "from/to required" });

    const userId = req.userId;

    // activity (steps, calories, floors, azm)
    const act = await prisma.dailyActivitySummary.findMany({
      where: { userId, date: { gte: new Date(from), lte: new Date(to) } },
      orderBy: { date: "asc" },
    });

    // resting HR (from zones table where restingBpm set for that date)
    const hrResting = await prisma.heartRateZoneSummary.findMany({
      where: { userId, date: { gte: new Date(from), lte: new Date(to) } },
      select: { date: true, restingBpm: true },
      orderBy: { date: "asc" },
    });

    // SpO2 average
    const spo2 = await prisma.spO2Daily.findMany({
      where: { userId, date: { gte: new Date(from), lte: new Date(to) } },
      select: { date: true, avgPercent: true },
      orderBy: { date: "asc" },
    });

    // Breathing rate
    const br = await prisma.respiratoryRateDaily.findMany({
      where: { userId, date: { gte: new Date(from), lte: new Date(to) } },
      select: { date: true, breathsPerMin: true },
      orderBy: { date: "asc" },
    });

    // Skin temperature (relative)
    const skin = await prisma.skinTempDaily.findMany({
      where: { userId, date: { gte: new Date(from), lte: new Date(to) } },
      select: { date: true, tempC: true },
      orderBy: { date: "asc" },
    });

    // index by ISO date key for easy join
    const toKey = (d) => new Date(d).toISOString().slice(0, 10);
    const map = new Map();
    for (const a of act) {
      map.set(toKey(a.date), {
        date: toKey(a.date),
        steps: a.steps,
        caloriesOut: a.caloriesOut,
        floors: a.floors,
        azmTotalMin: a.azmTotalMin,
      });
    }
    for (const r of hrResting) {
      const k = toKey(r.date);
      map.set(k, { ...(map.get(k) || { date: k }), restingBpm: r.restingBpm ?? null });
    }
    for (const s of spo2) {
      const k = toKey(s.date);
      map.set(k, { ...(map.get(k) || { date: k }), spo2Avg: s.avgPercent ?? null });
    }
    for (const x of br) {
      const k = toKey(x.date);
      map.set(k, { ...(map.get(k) || { date: k }), brRate: x.breathsPerMin ?? null });
    }
    for (const t of skin) {
      const k = toKey(t.date);
      map.set(k, { ...(map.get(k) || { date: k }), skinRel: t.tempC ?? null });
    }

    const rows = [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
    res.json({ rows });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
}

/**
 * /api/history/monthly?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Roll up daily rows into YYYY-MM buckets (sum/avg as appropriate)
 */
export async function monthlyHistory(req, res) {
  try {
    const { from, to } = req.query;
    if (!from || !to) return res.status(400).json({ error: "from/to required" });

    const userId = req.userId;
    const d = await prisma.dailyActivitySummary.findMany({
      where: { userId, date: { gte: new Date(from), lte: new Date(to) } },
      orderBy: { date: "asc" },
    });

    // very simple rollup; if you want medians/weighted avgs for vitals, adjust
    const bucket = new Map();
    const monthKey = (dt) => new Date(dt).toISOString().slice(0, 7); // YYYY-MM

    for (const r of d) {
      const k = monthKey(r.date);
      const cur = bucket.get(k) || { month: k, steps: 0, caloriesOut: 0, floors: 0, azmTotalMin: 0 };
      cur.steps += r.steps || 0;
      cur.caloriesOut += r.caloriesOut || 0;
      cur.floors += r.floors || 0;
      cur.azmTotalMin += r.azmTotalMin || 0;
      bucket.set(k, cur);
    }

    const rows = [...bucket.values()].sort((a, b) => a.month.localeCompare(b.month));
    res.json({ rows });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
}
