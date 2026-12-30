import express from "express";
import {
  createCheckoutSession,
  getCustomerPayments,
  markPaymentCancelled,
  verifyStripeSession,
} from "../controllers/payment.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/my", authenticate, authorizeRoles("CUSTOMER"), getCustomerPayments);
router.post(
  "/create-checkout-session",
  authenticate,
  authorizeRoles("CUSTOMER"),
  createCheckoutSession
);
router.post(
  "/verify-session",
  authenticate,
  authorizeRoles("CUSTOMER"),
  verifyStripeSession
);
router.post(
  "/mark-cancelled",
  authenticate,
  authorizeRoles("CUSTOMER"),
  markPaymentCancelled
);

export default router;
