// src/routes/auth.js
import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { requireAuthSoft } from "../security/requireAuth.js";

const router = Router();

// Frontend should call this single URL to start Fitbit login:
router.get("/fitbit/start", authController.startFitbit);

// Fitbit redirects here:
router.get("/fitbit/callback", authController.callback);

// Optional probe (requires uid cookie set by /fitbit/start):
router.get("/fitbit/linked", requireAuthSoft, authController.linked);

export default router;
