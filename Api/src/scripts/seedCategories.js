import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Category from "../models/category.model.js";

dotenv.config();

const DEFAULT_CATEGORIES = [
  {
    name: "Plastic & Polymers",
    description:
      "Clean household and commercial plastics sorted for high-grade granulation and reuse.",
    image: "/images/categories/plastic.svg",
    pricePerKg: 1.5,
    examples: ["PET Bottles", "HDPE Jugs", "Food Containers", "Packaging Film"],
    isActive: true,
  },
  {
    name: "Paper & Cardboard",
    description:
      "Dry corrugated boxes, office paper, and newspapers pulped into recycled paper goods.",
    image: "/images/categories/paper.svg",
    pricePerKg: 0.9,
    examples: ["Shipping Boxes", "Office Paper", "Magazines", "Paper Bags"],
    isActive: true,
  },
  {
    name: "Glass & Bottles",
    description:
      "Clear and colored glass jars and bottles crushed into cullet for infinite recycling.",
    image: "/images/categories/glass.svg",
    pricePerKg: 1.2,
    examples: ["Beverage Bottles", "Food Jars", "Glass Containers"],
    isActive: true,
  },
  {
    name: "Metal & Cans",
    description:
      "Aluminum beverage cans, tin containers, and scrap metals recovered with high efficiency.",
    image: "/images/categories/metal.svg",
    pricePerKg: 2.4,
    examples: ["Aluminum Cans", "Tin Cans", "Copper Wire", "Steel Scrap"],
    isActive: true,
  },
  {
    name: "E-Waste & Electronics",
    description:
      "Retired electronics safely dismantled to recover precious metals and prevent toxic leaching.",
    image: "/images/categories/ewaste.svg",
    pricePerKg: 3.5,
    examples: ["Old Laptops", "Smartphones", "Chargers & Cables", "Circuit Boards"],
    isActive: true,
  },
  {
    name: "Organic & Compost",
    description:
      "Biodegradable kitchen and garden waste converted into nutrient-rich urban compost.",
    image: "/images/categories/organic.svg",
    pricePerKg: 0.75,
    examples: ["Food Scraps", "Coffee Grounds", "Yard Trimmings", "Fruit Peels"],
    isActive: true,
  },
];

async function seedCategories() {
  try {
    await connectDB();

    for (const item of DEFAULT_CATEGORIES) {
      await Category.updateOne(
        { name: item.name },
        { $setOnInsert: item },
        { upsert: true }
      );
    }

    console.log("Waste categories seeded successfully.");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed categories:", error.message);
    process.exit(1);
  }
}

seedCategories();
