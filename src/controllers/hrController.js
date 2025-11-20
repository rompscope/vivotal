// src/controllers/hrController.js
import { prisma } from "../db/prismaClient.js";

/**
 * /api/hr/intraday?minutes=180
 * Returns recent intraday HR samples stored in DB for charting.
 */
export async function intradayRecent(req, res) {
  try {
    const mins = Math.max(1, Math.min(1440, Number(req.query.minutes || 180)));
    const since = new Date(Date.now() - mins * 60_000);

    const rows = await prisma.heartRateIntradaySample.findMany({
      where: { userId: req.userId, ts: { gte: since } },
      orderBy: { ts: "asc" },
      take: 5000,
    });

    res.json({
      hr: rows.map(r => ({ ts: r.ts, bpm: r.bpm, source: r.source ?? null })),
    });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
}
