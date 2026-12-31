import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import connectDB from "./config/db.js";
import { handleStripeWebhook } from "./controllers/payment.controller.js";
import { authenticate } from "./middlewares/auth.middleware.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/error.middleware.js";
import adminOperatorRoutes from "./routes/adminOperator.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import areaRoutes from "./routes/area.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import operatorRoutes from "./routes/operator.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import recyclingRoutes from "./routes/recycling.routes.js";
import requestRoutes from "./routes/request.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();

const allowedOrigin = (
  process.env.CLIENT_URL || "http://localhost:3000"
).replace(/\/+$/, "");

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);
app.use(morgan("dev"));
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleStripeWebhook
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EcoPulse API is running",
  });
});

app.get("/api/auth/me", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

app.use("/api/categories", categoryRoutes);
app.use("/api/areas", areaRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/operator", operatorRoutes);
app.use("/api/recycling", recyclingRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/admin/operators", adminOperatorRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
