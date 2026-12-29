import express from "express";
import { getActiveAreas } from "../controllers/area.controller.js";

const router = express.Router();

router.get("/", getActiveAreas);

export default router;
