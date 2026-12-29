import { createRemoteJWKSet, jwtVerify } from "jose";
import mongoose from "mongoose";
import User from "../models/user.model.js";

let jwksClient = null;

function getJwksClient() {
  if (!jwksClient) {
    const baseUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";
    jwksClient = createRemoteJWKSet(new URL(`${baseUrl}/api/auth/jwks`));
  }
  return jwksClient;
}

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Missing Bearer token.",
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Empty Bearer token.",
      });
    }

    const baseUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";
    const { payload } = await jwtVerify(token, getJwksClient(), {
      issuer: baseUrl,
      audience: baseUrl,
    });

    const userId = payload.id || payload.sub;
    let user = null;

    if (userId && mongoose.Types.ObjectId.isValid(String(userId))) {
      user = await User.findById(userId).lean();
    }
    if (!user && payload.email) {
      user = await User.findOne({ email: String(payload.email).toLowerCase() }).lean();
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Please contact support.",
      });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      phone: user.phone || "",
      role: user.role || "CUSTOMER",
      isActive: user.isActive !== false,
      image: user.image || null,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
}
