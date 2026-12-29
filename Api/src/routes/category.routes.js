import express from "express";
import {
  getActiveCategories,
  getCategoryById,
} from "../controllers/category.controller.js";

const router = express.Router();

router.get("/", getActiveCategories);
router.get("/:id", getCategoryById);

export default router;
