import Category from "../models/category.model.js";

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
