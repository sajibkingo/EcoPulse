import express from "express";
import {
  confirmFinalFee,
  getOperatorDashboardStats,
  getOperatorRequestById,
  getOperatorRequests,
  recordWasteCollection,
  schedulePickup,
} from "../controllers/operator.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authenticate, authorizeRoles("OPERATOR"));

router.get("/stats", getOperatorDashboardStats);
router.get("/requests", getOperatorRequests);
router.get("/requests/:id", getOperatorRequestById);
router.patch("/requests/:id/schedule", schedulePickup);
router.patch("/requests/:id/collect", recordWasteCollection);
router.patch("/requests/:id/confirm-fee", confirmFinalFee);

export default router;
