import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { hashPassword } from "../utils/password.js";

dotenv.config();

async function seedAdmin() {
  try {
    await connectDB();

    const adminEmail = (
      process.env.ADMIN_EMAIL || "admin@ecopulse.com"
    ).toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";
    if (adminPassword.length < 6 || !/[A-Z]/.test(adminPassword)) {
      throw new Error(
        "ADMIN_PASSWORD must be at least 6 characters and include at least 1 capital letter."
      );
    }
    const adminName = process.env.ADMIN_NAME || "EcoPulse Admin";
    const adminPhone = process.env.ADMIN_PHONE || "+8801700000001";

    const db = mongoose.connection.db;
    const usersCol = db.collection("user");
    const accountsCol = db.collection("account");

    const existingUser = await usersCol.findOne({ email: adminEmail });
    if (existingUser) {
      await usersCol.updateOne(
        { _id: existingUser._id },
        {
          $set: {
            role: "ADMIN",
            isActive: true,
            emailVerified: true,
            updatedAt: new Date(),
          },
        }
      );
      console.log(`Admin account already exists and is verified: ${adminEmail}`);
      await mongoose.disconnect();
      process.exit(0);
    }

    const now = new Date();
    const userInsert = await usersCol.insertOne({
      name: adminName,
      email: adminEmail,
      phone: adminPhone,
      role: "ADMIN",
      isActive: true,
      emailVerified: true,
      image: null,
      createdAt: now,
      updatedAt: now,
    });

    const hashedPassword = await hashPassword(adminPassword);

    await accountsCol.insertOne({
      accountId: userInsert.insertedId.toString(),
      providerId: "credential",
      userId: userInsert.insertedId,
      password: hashedPassword,
      createdAt: now,
      updatedAt: now,
    });

    console.log(`Admin account created successfully: ${adminEmail}`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed Admin account:", error.message);
    process.exit(1);
  }
}

seedAdmin();
