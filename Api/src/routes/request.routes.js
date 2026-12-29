import express from "express";
import {
  approveAndAssignOperator,
  cancelCustomerRequest,
  createCollectionRequest,
  getAllRequestsAdmin,
  getCustomerDashboardStats,
  getCustomerRequestById,
  getCustomerRequests,
  reassignOperator,
  rejectRequestAdmin,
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

router.get(
  "/admin/all",
  authenticate,
  authorizeRoles("ADMIN"),
  getAllRequestsAdmin
);
router.patch(
  "/admin/:id/approve-assign",
  authenticate,
  authorizeRoles("ADMIN"),
  approveAndAssignOperator
);
router.patch(
  "/admin/:id/reassign",
  authenticate,
  authorizeRoles("ADMIN"),
  reassignOperator
);
router.patch(
  "/admin/:id/reject",
  authenticate,
  authorizeRoles("ADMIN"),
  rejectRequestAdmin
);

export default router;
