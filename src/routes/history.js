// src/routes/history.js
import { Router } from "express";
import requireAuth from "../middleware/requireAuth.js";
import { dailyHistory, monthlyHistory } from "../controllers/historyController.js";

const router = Router();

router.get("/daily", requireAuth, dailyHistory);
router.get("/monthly", requireAuth, monthlyHistory);

export default router;
