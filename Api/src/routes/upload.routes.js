import express from "express";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { uploadImage } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.post(
  "/image",
  authenticate,
  uploadImage.single("image"),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No image file provided.",
        });
      }

      const folder =
        typeof req.body.folder === "string" && req.body.folder.trim()
          ? `ecopulse/${req.body.folder.trim()}`
          : "ecopulse/uploads";

      const result = await uploadBufferToCloudinary(req.file.buffer, folder);

      res.status(200).json({
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
