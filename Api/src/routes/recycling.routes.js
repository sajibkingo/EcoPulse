import express from "express";
import {
  completeRecyclingRequest,
  getActiveRecyclingCenters,
  getPaidRequestsForRecycling,
  updateItemRecycling,
} from "../controllers/recycling.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/centers", authenticate, getActiveRecyclingCenters);
router.get(
  "/my-paid",
  authenticate,
  authorizeRoles("OPERATOR"),
  getPaidRequestsForRecycling
);
router.patch(
  "/:requestId/items/:itemId",
  authenticate,
  authorizeRoles("OPERATOR"),
  updateItemRecycling
);
router.patch(
  "/:requestId/complete",
  authenticate,
  authorizeRoles("OPERATOR"),
  completeRecyclingRequest
);

export default router;
