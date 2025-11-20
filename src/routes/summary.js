// src/routes/summary.js
import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { summaryController } from "../controllers/summaryController.js";

const router = Router();

// GET /api/fitbit/summary?date=YYYY-MM-DD
router.get("/fitbit/summary", requireAuth, summaryController.allData);

export default router;
