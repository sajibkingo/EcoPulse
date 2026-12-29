import express from "express";
import { getAdminAnalytics } from "../controllers/analytics.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/admin", authenticate, authorizeRoles("ADMIN"), getAdminAnalytics);

export default router;
