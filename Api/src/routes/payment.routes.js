import express from "express";
import { getCustomerPayments } from "../controllers/payment.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/my", authenticate, authorizeRoles("CUSTOMER"), getCustomerPayments);

export default router;
