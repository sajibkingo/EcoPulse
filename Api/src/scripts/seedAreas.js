import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Area from "../models/area.model.js";

dotenv.config();

const DEFAULT_AREAS = [
  {
    name: "Gulshan & Banani",
    city: "Dhaka",
    description: "Residential and commercial zones in Gulshan 1, 2 and Banani.",
    isActive: true,
  },
  {
    name: "Dhanmondi",
    city: "Dhaka",
    description: "All Dhanmondi residential blocks and Lake Circus areas.",
    isActive: true,
  },
  {
    name: "Uttara Sectors 1-14",
    city: "Dhaka",
    description: "Full coverage across Uttara residential sectors.",
    isActive: true,
  },
  {
    name: "Mirpur DOHS & Pallabi",
    city: "Dhaka",
    description: "Mirpur DOHS, Sector 10, 11, and Pallabi pickup routes.",
    isActive: true,
  },
  {
    name: "Bashundhara R/A",
    city: "Dhaka",
    description: "Bashundhara Residential Area Blocks A through N.",
    isActive: true,
  },
];

async function seedAreas() {
  try {
    await connectDB();

    for (const item of DEFAULT_AREAS) {
      await Area.updateOne(
        { name: item.name, city: item.city },
        { $setOnInsert: item },
        { upsert: true }
      );
    }

    console.log("Service areas seeded successfully.");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed areas:", error.message);
    process.exit(1);
  }
}

seedAreas();
