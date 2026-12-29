import express from "express";
import {
  createOperator,
  deleteOrDeactivateOperator,
  getAllOperators,
  getOperatorDetails,
  updateOperator,
} from "../controllers/adminOperator.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authenticate, authorizeRoles("ADMIN"));

router.get("/", getAllOperators);
router.post("/", createOperator);
router.get("/:id", getOperatorDetails);
router.patch("/:id", updateOperator);
router.delete("/:id", deleteOrDeactivateOperator);

export default router;
