import express from "express";
import { getMyProfile, updateMyProfile } from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/profile", authenticate, getMyProfile);
router.patch("/profile", authenticate, updateMyProfile);

export default router;
