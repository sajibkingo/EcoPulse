import Area from "../models/area.model.js";
import CollectionRequest from "../models/collectionRequest.model.js";

export async function getActiveAreas(req, res, next) {
  try {
    const areas = await Area.find({ isActive: true })
      .sort({ city: 1, name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      areas,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllAreasAdmin(req, res, next) {
  try {
    const areas = await Area.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      areas,
    });
  } catch (error) {
    next(error);
  }
}

export async function createArea(req, res, next) {
  try {
    const { name, city, description = "", isActive } = req.body;
    if (!name?.trim() || !city?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Area name and city/district are required.",
      });
    }

    const area = await Area.create({
      name: name.trim(),
      city: city.trim(),
      description: String(description || "").trim(),
      isActive: isActive !== false,
    });

    res.status(201).json({
      success: true,
      message: "Service area created successfully.",
      area,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateArea(req, res, next) {
  try {
    const { id } = req.params;
    const { name, city, description, isActive } = req.body;

    const updates = {};
    if (typeof name === "string" && name.trim()) updates.name = name.trim();
    if (typeof city === "string" && city.trim()) updates.city = city.trim();
    if (typeof description === "string") {
      updates.description = description.trim();
    }
    if (typeof isActive === "boolean") {
      updates.isActive = isActive;
    }

    const updated = await Area.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Service area not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service area updated successfully.",
      area: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteOrDeactivateArea(req, res, next) {
  try {
    const { id } = req.params;
    const area = await Area.findById(id);
    if (!area) {
      return res.status(404).json({
        success: false,
        message: "Service area not found.",
      });
    }

    const isUsed = await CollectionRequest.exists({ areaId: area._id });
    if (isUsed) {
      area.isActive = false;
      await area.save();
      return res.status(200).json({
        success: true,
        deactivated: true,
        message:
          "Area is used in existing collection requests and was deactivated instead of deleted.",
      });
    }

    await Area.deleteOne({ _id: area._id });
    res.status(200).json({
      success: true,
      deactivated: false,
      message: "Unused service area deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
