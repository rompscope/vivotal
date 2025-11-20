import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { historyController } from "../controllers/historyController.js";

export const historyRoutes = Router();
historyRoutes.get("/api/history/latest", requireAuth, historyController.latest);