import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const r = Router();
/*
r.get("/auth/login-demo", authController.loginDemo);
r.get("/auth/status", requireAuth, authController.status);
r.get("/auth/fitbit", requireAuth, authController.startFitbit);
r.get("/fitbit/callback", authController.callback);
r.get("/fitbit/linked", requireAuth, authController.linked);
*/
export default r;
