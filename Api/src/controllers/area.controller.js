import Area from "../models/area.model.js";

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
