import mongoose from "mongoose";
import CollectionRequest from "../models/collectionRequest.model.js";
import RecyclingCenter from "../models/recyclingCenter.model.js";
import { createNotification } from "../utils/notify.js";

export async function getActiveRecyclingCenters(req, res, next) {
  try {
    const centers = await RecyclingCenter.find({ isActive: true })
      .sort({ name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      centers,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPaidRequestsForRecycling(req, res, next) {
  try {
    const operatorObjectId = new mongoose.Types.ObjectId(req.user.id);
    const requests = await CollectionRequest.find({
      operatorId: operatorObjectId,
      paymentStatus: "PAID",
      status: { $in: ["PAID", "COMPLETED"] },
    })
      .sort({ updatedAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateItemRecycling(req, res, next) {
  try {
    const { requestId, itemId } = req.params;
    const {
      recyclableWeightKg,
      nonRecyclableWeightKg,
      recyclingCenterId = null,
      processingNotes = "",
    } = req.body;

    const request = await CollectionRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found.",
      });
    }

    if (!request.operatorId || request.operatorId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied. This request is not assigned to you.",
      });
    }

    if (request.paymentStatus !== "PAID" || request.status !== "PAID") {
      return res.status(400).json({
        success: false,
        message: "Recycling can only be recorded for paid requests.",
      });
    }

    const item = request.items.id(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Waste category item not found in request.",
      });
    }

    const recyclable = Number(recyclableWeightKg);
    const nonRecyclable = Number(nonRecyclableWeightKg);

    if (
      !Number.isFinite(recyclable) ||
      !Number.isFinite(nonRecyclable) ||
      recyclable < 0 ||
      nonRecyclable < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Recyclable and non-recyclable weights must be valid non-negative numbers.",
      });
    }

    const sum = Number((recyclable + nonRecyclable).toFixed(2));
    const actual = Number((item.actualWeightKg || 0).toFixed(2));

    if (Math.abs(sum - actual) > 0.01) {
      return res.status(400).json({
        success: false,
        message: `Recyclable (${recyclable} kg) + Non-Recyclable (${nonRecyclable} kg) must equal Actual Collected Weight (${actual} kg).`,
      });
    }

    let centerName = "";
    let validCenterId = null;
    if (recyclingCenterId) {
      const center = await RecyclingCenter.findById(recyclingCenterId).lean();
      if (!center || !center.isActive) {
        return res.status(400).json({
          success: false,
          message: "Selected recycling center is invalid or inactive.",
        });
      }
      validCenterId = center._id;
      centerName = center.name;
    }

    item.recyclableWeightKg = Number(recyclable.toFixed(2));
    item.nonRecyclableWeightKg = Number(nonRecyclable.toFixed(2));
    item.recyclingCenterId = validCenterId;
    item.recyclingCenterName = centerName;
    item.processingNotes = String(processingNotes || "").trim();
    item.processingStatus = "PROCESSED";

    await request.save();

    res.status(200).json({
      success: true,
      message: `Recycling recorded for ${item.categoryName}.`,
      request,
    });
  } catch (error) {
    next(error);
  }
}

export async function completeRecyclingRequest(req, res, next) {
  try {
    const { requestId } = req.params;
    const request = await CollectionRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found.",
      });
    }

    if (!request.operatorId || request.operatorId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied. This request is not assigned to you.",
      });
    }

    if (request.status !== "PAID") {
      return res.status(400).json({
        success: false,
        message: "Only paid requests can be marked as completed.",
      });
    }

    const allProcessed = request.items.every(
      (item) => item.processingStatus === "PROCESSED"
    );
    if (!allProcessed) {
      return res.status(400).json({
        success: false,
        message: "All waste categories must be processed before marking as completed.",
      });
    }

    request.status = "COMPLETED";
    await request.save();

    await createNotification({
      userId: request.customerId,
      title: "Recycling Completed",
      message: `All waste for request ${request.requestNumber} has been sorted and recycled. View your recycling summary!`,
      type: "RECYCLING_COMPLETED",
      requestId: request._id,
    });

    res.status(200).json({
      success: true,
      message: "Collection request marked as COMPLETED.",
      request,
    });
  } catch (error) {
    next(error);
  }
}
