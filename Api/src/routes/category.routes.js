import express from "express";
import {
  createCategory,
  deleteOrDeactivateCategory,
  getActiveCategories,
  getAllCategoriesAdmin,
  getCategoryById,
  updateCategory,
} from "../controllers/category.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get(
  "/admin/all",
  authenticate,
  authorizeRoles("ADMIN"),
  getAllCategoriesAdmin
);
router.post("/", authenticate, authorizeRoles("ADMIN"), createCategory);
router.patch("/:id", authenticate, authorizeRoles("ADMIN"), updateCategory);
router.delete(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  deleteOrDeactivateCategory
);

router.get("/", getActiveCategories);
router.get("/:id", getCategoryById);

export default router;
