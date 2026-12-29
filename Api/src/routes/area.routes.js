import express from "express";
import {
  createArea,
  deleteOrDeactivateArea,
  getActiveAreas,
  getAllAreasAdmin,
  updateArea,
} from "../controllers/area.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get(
  "/admin/all",
  authenticate,
  authorizeRoles("ADMIN"),
  getAllAreasAdmin
);
router.post("/", authenticate, authorizeRoles("ADMIN"), createArea);
router.patch("/:id", authenticate, authorizeRoles("ADMIN"), updateArea);
router.delete(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  deleteOrDeactivateArea
);

router.get("/", getActiveAreas);

export default router;
