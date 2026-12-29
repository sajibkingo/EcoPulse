import mongoose from "mongoose";
import CollectionRequest from "../models/collectionRequest.model.js";
import { calculateFinalFee } from "../utils/feeCalculator.js";
import { createNotification } from "../utils/notify.js";

export async function getOperatorDashboardStats(req, res, next) {
  try {
    const operatorObjectId = new mongoose.Types.ObjectId(req.user.id);

    const [
      totalAssignedRequests,
      newAssignedRequests,
      scheduledPickups,
      collectedRequests,
      completedRequests,
      statusAgg,
      categoryAgg,
    ] = await Promise.all([
      CollectionRequest.countDocuments({ operatorId: operatorObjectId }),
      CollectionRequest.countDocuments({
        operatorId: operatorObjectId,
        status: "APPROVED",
      }),
      CollectionRequest.countDocuments({
        operatorId: operatorObjectId,
        status: "SCHEDULED",
      }),
      CollectionRequest.countDocuments({
        operatorId: operatorObjectId,
        status: { $in: ["COLLECTED", "AWAITING_PAYMENT", "PAID"] },
      }),
      CollectionRequest.countDocuments({
        operatorId: operatorObjectId,
        status: "COMPLETED",
      }),
      CollectionRequest.aggregate([
        { $match: { operatorId: operatorObjectId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      CollectionRequest.aggregate([
        { $match: { operatorId: operatorObjectId } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.categoryName",
            actualWeight: { $sum: "$items.actualWeightKg" },
            estimatedWeight: { $sum: "$items.estimatedWeightKg" },
          },
        },
        { $sort: { actualWeight: -1 } },
      ]),
    ]);

    const totalCollectedWeight = Number(
      categoryAgg
        .reduce((sum, item) => sum + (item.actualWeight || 0), 0)
        .toFixed(2)
    );

    res.status(200).json({
      success: true,
      stats: {
        totalAssignedRequests,
        newAssignedRequests,
        scheduledPickups,
        collectedRequests,
        completedRequests,
        totalCollectedWeight,
      },
      collectionStatistics: statusAgg.map((item) => ({
        status: item._id,
        count: item.count,
      })),
      categoryDistribution: categoryAgg.map((item) => ({
        category: item._id,
        actualWeight: Number((item.actualWeight || 0).toFixed(2)),
        estimatedWeight: Number((item.estimatedWeight || 0).toFixed(2)),
      })),
    });
  } catch (error) {
    next(error);
  }
}

export async function getOperatorRequests(req, res, next) {
  try {
    const operatorObjectId = new mongoose.Types.ObjectId(req.user.id);
    const {
      search = "",
      status = "",
      sort = "newest",
      page = "1",
      limit = "10",
    } = req.query;

    const query = { operatorId: operatorObjectId };

    if (search.trim()) {
      query.$or = [
        { requestNumber: { $regex: search.trim(), $options: "i" } },
        { customerName: { $regex: search.trim(), $options: "i" } },
      ];
    }
    if (status && status !== "ALL") {
      query.status = status;
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
    const sortOrder = sort === "oldest" ? 1 : -1;

    const [requests, total] = await Promise.all([
      CollectionRequest.find(query)
        .sort({ createdAt: sortOrder })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      CollectionRequest.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      requests,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getOperatorRequestById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    const request = await CollectionRequest.findById(id).lean();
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

    res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    next(error);
  }
}

export async function schedulePickup(req, res, next) {
  try {
    const { id } = req.params;
    const { scheduledDate, scheduledTimeSlot } = req.body;

    if (!scheduledDate || !scheduledTimeSlot) {
      return res.status(400).json({
        success: false,
        message: "Confirmed pickup date and time slot are required.",
      });
    }

    const request = await CollectionRequest.findById(id);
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

    if (!["APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: "Only approved or scheduled requests can be scheduled.",
      });
    }

    request.scheduledDate = scheduledDate;
    request.scheduledTimeSlot = scheduledTimeSlot;
    request.status = "SCHEDULED";
    await request.save();

    await createNotification({
      userId: request.customerId,
      title: "Pickup Scheduled",
      message: `Your request ${request.requestNumber} is scheduled for ${scheduledDate} (${scheduledTimeSlot}).`,
      type: "PICKUP_SCHEDULED",
      requestId: request._id,
    });

    res.status(200).json({
      success: true,
      message: "Pickup schedule confirmed.",
      request,
    });
  } catch (error) {
    next(error);
  }
}

export async function recordWasteCollection(req, res, next) {
  try {
    const { id } = req.params;
    const {
      items,
      collectionProofImage = null,
      collectionNotes = "",
      collectedAt,
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Actual weights for waste categories are required.",
      });
    }

    const request = await CollectionRequest.findById(id);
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

    if (!["SCHEDULED", "COLLECTED"].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: "Request must be scheduled before recording collection.",
      });
    }

    const weightMap = new Map(
      items.map((entry) => [String(entry.itemId), Number(entry.actualWeightKg)])
    );

    for (const reqItem of request.items) {
      const actual = weightMap.get(reqItem._id.toString());
      if (!Number.isFinite(actual) || actual <= 0) {
        return res.status(400).json({
          success: false,
          message: `Actual weight must be greater than 0 for ${reqItem.categoryName}.`,
        });
      }
      reqItem.actualWeightKg = Number(actual.toFixed(2));
    }

    request.collectionProofImage = collectionProofImage || request.collectionProofImage;
    request.collectionNotes = String(collectionNotes || "").trim();
    request.collectedAt = collectedAt ? new Date(collectedAt) : new Date();
    request.status = "COLLECTED";
    await request.save();

    await createNotification({
      userId: request.customerId,
      title: "Waste Collected",
      message: `Waste for request ${request.requestNumber} has been collected and weighed.`,
      type: "WASTE_COLLECTED",
      requestId: request._id,
    });

    res.status(200).json({
      success: true,
      message: "Waste collection recorded successfully.",
      request,
    });
  } catch (error) {
    next(error);
  }
}

export async function confirmFinalFee(req, res, next) {
  try {
    const { id } = req.params;
    const request = await CollectionRequest.findById(id);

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

    if (request.status !== "COLLECTED") {
      return res.status(400).json({
        success: false,
        message: "Final fee can only be confirmed after waste collection is recorded.",
      });
    }

    const finalFee = calculateFinalFee(request.items);
    if (finalFee <= 0) {
      return res.status(400).json({
        success: false,
        message: "Calculated final fee must be greater than 0.",
      });
    }

    request.finalFee = finalFee;
    request.status = "AWAITING_PAYMENT";
    await request.save();

    await createNotification({
      userId: request.customerId,
      title: "Final Fee Ready",
      message: `Final fee of $${finalFee.toFixed(2)} is ready for request ${request.requestNumber}. Please complete payment.`,
      type: "AWAITING_PAYMENT",
      requestId: request._id,
    });

    res.status(200).json({
      success: true,
      message: "Final collection fee calculated and confirmed.",
      request,
    });
  } catch (error) {
    next(error);
  }
}
