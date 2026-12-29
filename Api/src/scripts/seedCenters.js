import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import RecyclingCenter from "../models/recyclingCenter.model.js";

dotenv.config();

const DEFAULT_CENTERS = [
  {
    name: "EcoPulse Central Sorting Facility",
    address: "Tejgaon Industrial Area, Dhaka",
    isActive: true,
  },
  {
    name: "GreenLoop Polymer & Glass Plant",
    address: "Gazipur Eco Park, Sector 3",
    isActive: true,
  },
  {
    name: "UrbanCompost & Paper Recovery Hub",
    address: "Savar Green Zone, Dhaka",
    isActive: true,
  },
];

async function seedCenters() {
  try {
    await connectDB();

    for (const item of DEFAULT_CENTERS) {
      await RecyclingCenter.updateOne(
        { name: item.name },
        { $setOnInsert: item },
        { upsert: true }
      );
    }

    console.log("Recycling centers seeded successfully.");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed recycling centers:", error.message);
    process.exit(1);
  }
}

seedCenters();
