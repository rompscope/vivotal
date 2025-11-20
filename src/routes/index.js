import { Router } from "express";
import authRoutes from "./authRoutes.js";
import fitbitRoutes from "./fitbitRoutes.js";
import bootstrapRoutes from "./bootstrapRoutes.js";

const r = Router();

r.use(authRoutes);
r.use(fitbitRoutes);
r.use(bootstrapRoutes);

r.get("/debug/token", (_req, res) => res.json({ ok: true }));

export default r;
