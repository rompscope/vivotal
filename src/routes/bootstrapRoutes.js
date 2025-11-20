import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { bootstrapController } from "../controllers/bootstrapController.js";

const r = Router();
r.get("/api/bootstrap/full", requireAuth, bootstrapController.full);
export default r;
