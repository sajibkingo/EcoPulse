import mongoose from "mongoose";
import Area from "../models/area.model.js";
import Category from "../models/category.model.js";
import CollectionRequest from "../models/collectionRequest.model.js";
import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";
import { calculateEstimatedFee } from "../utils/feeCalculator.js";
import { createNotification, notifyAdmins } from "../utils/notify.js";
import { generateRequestNumber } from "../utils/requestNumber.js";

export async function createCollectionRequest(req, res, next) {
  try {
    const {
      areaId,
      pickupAddress,
      preferredDate,
      preferredTimeSlot,
      instructions = "",
      items,
    } = req.body;

    if (
      !areaId ||
      !pickupAddress?.trim() ||
      !preferredDate ||
      !preferredTimeSlot ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Area, pickup address, preferred date, time slot, and at least one waste category are required.",
      });
    }

    const area = await Area.findById(areaId).lean();
    if (!area || !area.isActive) {
      return res.status(400).json({
        success: false,
        message: "Selected service area is invalid or inactive.",
      });
    }

    const categoryIds = items.map((item) => item.categoryId);
    const categories = await Category.find({
      _id: { $in: categoryIds },
      isActive: true,
    }).lean();

    const categoryMap = new Map(
      categories.map((cat) => [cat._id.toString(), cat])
    );

    const formattedItems = [];
    for (const item of items) {
      const cat = categoryMap.get(String(item.categoryId));
      if (!cat) {
        return res.status(400).json({
          success: false,
          message: "One or more selected waste categories are invalid or inactive.",
        });
      }
      const estimatedWeight = Number(item.estimatedWeightKg);
      if (!Number.isFinite(estimatedWeight) || estimatedWeight <= 0) {
        return res.status(400).json({
          success: false,
          message: `Estimated weight must be greater than 0 for ${cat.name}.`,
        });
      }

      formattedItems.push({
        categoryId: cat._id,
        categoryName: cat.name,
        unitPrice: cat.pricePerKg,
        estimatedWeightKg: estimatedWeight,
        description: String(item.description || "").trim(),
        wasteImage: item.wasteImage || null,
      });
    }

    const estimatedFee = calculateEstimatedFee(formattedItems);
    let requestNumber = generateRequestNumber();
    while (await CollectionRequest.exists({ requestNumber })) {
      requestNumber = generateRequestNumber();
    }

    const created = await CollectionRequest.create({
      requestNumber,
      customerId: new mongoose.Types.ObjectId(req.user.id),
      customerName: req.user.name,
      customerEmail: req.user.email,
      customerPhone: req.user.phone || "",
      areaId: area._id,
      areaName: `${area.name}, ${area.city}`,
      pickupAddress: pickupAddress.trim(),
      preferredDate,
      preferredTimeSlot,
      instructions: String(instructions || "").trim(),
      items: formattedItems,
      estimatedFee,
      finalFee: 0,
      status: "REQUESTED",
      paymentStatus: "UNPAID",
    });

    await notifyAdmins({
      title: "New Collection Request",
      message: `${req.user.name} submitted request ${created.requestNumber}.`,
      type: "REQUEST_CREATED",
      requestId: created._id,
    });

    res.status(201).json({
      success: true,
      message: "Waste collection request submitted successfully.",
      request: created,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomerDashboardStats(req, res, next) {
  try {
    const customerObjectId = new mongoose.Types.ObjectId(req.user.id);

    const [
      totalRequests,
      pendingRequests,
      scheduledPickups,
      completedCollections,
      wasteAgg,
      paymentAgg,
      statusAgg,
      recentRequests,
    ] = await Promise.all([
      CollectionRequest.countDocuments({ customerId: customerObjectId }),
      CollectionRequest.countDocuments({
        customerId: customerObjectId,
        status: { $in: ["REQUESTED", "APPROVED"] },
      }),
      CollectionRequest.countDocuments({
        customerId: customerObjectId,
        status: "SCHEDULED",
      }),
      CollectionRequest.countDocuments({
        customerId: customerObjectId,
        status: "COMPLETED",
      }),
      CollectionRequest.aggregate([
        {
          $match: {
            customerId: customerObjectId,
            status: {
              $in: ["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"],
            },
          },
        },
        { $unwind: "$items" },
        {
          $group: {
            _id: null,
            totalWeight: { $sum: "$items.actualWeightKg" },
          },
        },
      ]),
      Payment.aggregate([
        {
          $match: {
            customerId: customerObjectId,
            status: "PAID",
          },
        },
        {
          $group: {
            _id: null,
            totalPaid: { $sum: "$amount" },
          },
        },
      ]),
      CollectionRequest.aggregate([
        { $match: { customerId: customerObjectId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      CollectionRequest.find({ customerId: customerObjectId })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalRequests,
        pendingRequests,
        scheduledPickups,
        completedCollections,
        totalWasteCollected: Number(
          (wasteAgg[0]?.totalWeight || 0).toFixed(2)
        ),
        totalAmountPaid: Number((paymentAgg[0]?.totalPaid || 0).toFixed(2)),
      },
      statusOverview: statusAgg.map((item) => ({
        status: item._id,
        count: item.count,
      })),
      recentRequests,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomerRequests(req, res, next) {
  try {
    const customerObjectId = new mongoose.Types.ObjectId(req.user.id);
    const {
      search = "",
      status = "",
      sort = "newest",
      page = "1",
      limit = "10",
    } = req.query;

    const query = { customerId: customerObjectId };

    if (search.trim()) {
      query.requestNumber = { $regex: search.trim(), $options: "i" };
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

export async function getCustomerRequestById(req, res, next) {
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

    if (request.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only view your own collection requests.",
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

export async function cancelCustomerRequest(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    const request = await CollectionRequest.findById(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found.",
      });
    }

    if (request.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only cancel your own requests.",
      });
    }

    const cancellableStatuses = ["REQUESTED", "APPROVED", "SCHEDULED"];
    if (!cancellableStatuses.includes(request.status)) {
      return res.status(400).json({
        success: false,
        message:
          "Request cannot be cancelled once waste collection has started.",
      });
    }

    request.status = "CANCELLED";
    await request.save();

    await notifyAdmins({
      title: "Request Cancelled",
      message: `Customer ${req.user.name} cancelled request ${request.requestNumber}.`,
      type: "REQUEST_CANCELLED",
      requestId: request._id,
    });

    if (request.operatorId) {
      await createNotification({
        userId: request.operatorId,
        title: "Assigned Request Cancelled",
        message: `Request ${request.requestNumber} was cancelled by the customer.`,
        type: "REQUEST_CANCELLED",
        requestId: request._id,
      });
    }

    res.status(200).json({
      success: true,
      message: "Collection request cancelled successfully.",
      request,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllRequestsAdmin(req, res, next) {
  try {
    const {
      search = "",
      status = "",
      paymentStatus = "",
      sort = "newest",
      page = "1",
      limit = "10",
    } = req.query;

    const query = {};
    if (search.trim()) {
      query.$or = [
        { requestNumber: { $regex: search.trim(), $options: "i" } },
        { customerName: { $regex: search.trim(), $options: "i" } },
      ];
    }
    if (status && status !== "ALL") {
      query.status = status;
    }
    if (paymentStatus && paymentStatus !== "ALL") {
      query.paymentStatus = paymentStatus;
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      fee_high: { finalFee: -1, estimatedFee: -1 },
      fee_low: { finalFee: 1, estimatedFee: 1 },
    };
    const sortQuery = sortMap[sort] || sortMap.newest;

    const [requests, total] = await Promise.all([
      CollectionRequest.find(query)
        .sort(sortQuery)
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

export async function approveAndAssignOperator(req, res, next) {
  try {
    const { id } = req.params;
    const { operatorId } = req.body;

    if (!operatorId || !mongoose.Types.ObjectId.isValid(operatorId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid active Operator.",
      });
    }

    const [request, operator] = await Promise.all([
      CollectionRequest.findById(id),
      User.findOne({
        _id: operatorId,
        role: "OPERATOR",
        isActive: { $ne: false },
      }).lean(),
    ]);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found.",
      });
    }

    if (!operator) {
      return res.status(400).json({
        success: false,
        message: "Selected Operator is invalid or inactive.",
      });
    }

    if (request.status !== "REQUESTED") {
      return res.status(400).json({
        success: false,
        message: "Only REQUESTED requests can be approved.",
      });
    }

    request.operatorId = operator._id;
    request.operatorName = operator.name;
    request.operatorEmail = operator.email;
    request.operatorPhone = operator.phone || "";
    request.status = "APPROVED";
    await request.save();

    await Promise.all([
      createNotification({
        userId: request.customerId,
        title: "Request Approved",
        message: `Your request ${request.requestNumber} was approved and assigned to ${operator.name}.`,
        type: "REQUEST_APPROVED",
        requestId: request._id,
      }),
      createNotification({
        userId: operator._id,
        title: "New Pickup Assigned",
        message: `You have been assigned collection request ${request.requestNumber}.`,
        type: "OPERATOR_ASSIGNED",
        requestId: request._id,
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Request approved and Operator assigned.",
      request,
    });
  } catch (error) {
    next(error);
  }
}

export async function reassignOperator(req, res, next) {
  try {
    const { id } = req.params;
    const { operatorId } = req.body;

    if (!operatorId || !mongoose.Types.ObjectId.isValid(operatorId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid active Operator.",
      });
    }

    const [request, operator] = await Promise.all([
      CollectionRequest.findById(id),
      User.findOne({
        _id: operatorId,
        role: "OPERATOR",
        isActive: { $ne: false },
      }).lean(),
    ]);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found.",
      });
    }

    if (!operator) {
      return res.status(400).json({
        success: false,
        message: "Selected Operator is invalid or inactive.",
      });
    }

    if (!["APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message:
          "Operator can only be reassigned before waste collection starts.",
      });
    }

    request.operatorId = operator._id;
    request.operatorName = operator.name;
    request.operatorEmail = operator.email;
    request.operatorPhone = operator.phone || "";
    await request.save();

    await Promise.all([
      createNotification({
        userId: request.customerId,
        title: "Operator Reassigned",
        message: `Request ${request.requestNumber} has been reassigned to ${operator.name}.`,
        type: "OPERATOR_REASSIGNED",
        requestId: request._id,
      }),
      createNotification({
        userId: operator._id,
        title: "Pickup Reassigned to You",
        message: `Collection request ${request.requestNumber} has been assigned to you.`,
        type: "OPERATOR_ASSIGNED",
        requestId: request._id,
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Operator reassigned successfully.",
      request,
    });
  } catch (error) {
    next(error);
  }
}

export async function rejectRequestAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required.",
      });
    }

    const request = await CollectionRequest.findById(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found.",
      });
    }

    if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: "Request cannot be rejected after collection has started.",
      });
    }

    request.status = "REJECTED";
    request.rejectionReason = rejectionReason.trim();
    await request.save();

    await createNotification({
      userId: request.customerId,
      title: "Request Rejected",
      message: `Your request ${request.requestNumber} was rejected. Reason: ${request.rejectionReason}`,
      type: "REQUEST_REJECTED",
      requestId: request._id,
    });

    res.status(200).json({
      success: true,
      message: "Collection request rejected.",
      request,
    });
  } catch (error) {
    next(error);
  }
}
