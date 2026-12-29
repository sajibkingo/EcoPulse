import Category from "../models/category.model.js";
import CollectionRequest from "../models/collectionRequest.model.js";

export async function getActiveCategories(req, res, next) {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ createdAt: 1 })
      .lean();

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCategoryById(req, res, next) {
  try {
    const category = await Category.findById(req.params.id).lean();
    if (!category || !category.isActive) {
      return res.status(404).json({
        success: false,
        message: "Waste category not found.",
      });
    }

    res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllCategoriesAdmin(req, res, next) {
  try {
    const categories = await Category.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, description, image, pricePerKg, examples, isActive } =
      req.body;

    if (!name?.trim() || !description?.trim() || !image?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name, description, and image are required.",
      });
    }

    const price = Number(pricePerKg);
    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price per kg must be a valid non-negative number.",
      });
    }

    const existing = await Category.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description.trim(),
      image: image.trim(),
      pricePerKg: price,
      examples: Array.isArray(examples)
        ? examples.map((e) => String(e).trim()).filter(Boolean)
        : [],
      isActive: isActive !== false,
    });

    res.status(201).json({
      success: true,
      message: "Waste category created successfully.",
      category,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, image, pricePerKg, examples, isActive } =
      req.body;

    const updates = {};
    if (typeof name === "string" && name.trim()) updates.name = name.trim();
    if (typeof description === "string" && description.trim()) {
      updates.description = description.trim();
    }
    if (typeof image === "string" && image.trim()) updates.image = image.trim();
    if (pricePerKg !== undefined) {
      const price = Number(pricePerKg);
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: "Price per kg must be a valid non-negative number.",
        });
      }
      updates.pricePerKg = price;
    }
    if (Array.isArray(examples)) {
      updates.examples = examples.map((e) => String(e).trim()).filter(Boolean);
    }
    if (typeof isActive === "boolean") {
      updates.isActive = isActive;
    }

    const updated = await Category.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Waste category not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Waste category updated successfully.",
      category: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteOrDeactivateCategory(req, res, next) {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Waste category not found.",
      });
    }

    const isUsed = await CollectionRequest.exists({
      "items.categoryId": category._id,
    });

    if (isUsed) {
      category.isActive = false;
      await category.save();
      return res.status(200).json({
        success: true,
        deactivated: true,
        message:
          "Category is used in existing collection records and was deactivated instead of deleted.",
      });
    }

    await Category.deleteOne({ _id: category._id });
    res.status(200).json({
      success: true,
      deactivated: false,
      message: "Unused waste category deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
