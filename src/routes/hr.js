// src/routes/hr.js
import { Router } from "express";
import requireAuth from "../middleware/requireAuth.js";
import { intradayRecent } from "../controllers/hrController.js";

const router = Router();

router.get("/intraday", requireAuth, intradayRecent);

export default router;
