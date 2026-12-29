import express from "express";
import {
  cancelCustomerRequest,
  createCollectionRequest,
  getCustomerDashboardStats,
  getCustomerRequestById,
  getCustomerRequests,
} from "../controllers/request.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/", authenticate, authorizeRoles("CUSTOMER"), createCollectionRequest);
router.get(
  "/my-stats",
  authenticate,
  authorizeRoles("CUSTOMER"),
  getCustomerDashboardStats
);
router.get("/my", authenticate, authorizeRoles("CUSTOMER"), getCustomerRequests);
router.get(
  "/my/:id",
  authenticate,
  authorizeRoles("CUSTOMER"),
  getCustomerRequestById
);
router.patch(
  "/my/:id/cancel",
  authenticate,
  authorizeRoles("CUSTOMER"),
  cancelCustomerRequest
);

export default router;
