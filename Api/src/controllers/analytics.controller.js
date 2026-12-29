import CollectionRequest from "../models/collectionRequest.model.js";
import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";

export async function getAdminAnalytics(req, res, next) {
  try {
    const [
      totalCustomers,
      totalOperators,
      totalRequests,
      pendingRequests,
      scheduledPickups,
      completedRequests,
      wasteAgg,
      revenueAgg,
      monthlyRequestsAgg,
      monthlyRevenueAgg,
      categoryDistAgg,
      statusDistAgg,
      areaStatsAgg,
      centerStatsAgg,
    ] = await Promise.all([
      User.countDocuments({ role: "CUSTOMER" }),
      User.countDocuments({ role: "OPERATOR" }),
      CollectionRequest.countDocuments(),
      CollectionRequest.countDocuments({ status: "REQUESTED" }),
      CollectionRequest.countDocuments({ status: "SCHEDULED" }),
      CollectionRequest.countDocuments({ status: "COMPLETED" }),
      CollectionRequest.aggregate([
        {
          $match: {
            status: {
              $in: ["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"],
            },
          },
        },
        { $unwind: "$items" },
        {
          $group: {
            _id: null,
            totalCollected: { $sum: "$items.actualWeightKg" },
            totalRecycled: { $sum: "$items.recyclableWeightKg" },
            totalNonRecycled: { $sum: "$items.nonRecyclableWeightKg" },
          },
        },
      ]),
      Payment.aggregate([
        { $match: { status: "PAID" } },
        { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
      ]),
      CollectionRequest.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
        { $limit: 12 },
      ]),
      Payment.aggregate([
        { $match: { status: "PAID" } },
        {
          $group: {
            _id: {
              year: {
                $year: { $ifNull: ["$paidAt", "$createdAt"] },
              },
              month: {
                $month: { $ifNull: ["$paidAt", "$createdAt"] },
              },
            },
            revenue: { $sum: "$amount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
        { $limit: 12 },
      ]),
      CollectionRequest.aggregate([
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.categoryName",
            collectedWeight: { $sum: "$items.actualWeightKg" },
            estimatedWeight: { $sum: "$items.estimatedWeightKg" },
          },
        },
        { $sort: { collectedWeight: -1 } },
      ]),
      CollectionRequest.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      CollectionRequest.aggregate([
        {
          $group: {
            _id: "$areaName",
            requests: { $sum: 1 },
          },
        },
        { $sort: { requests: -1 } },
        { $limit: 10 },
      ]),
      CollectionRequest.aggregate([
        { $unwind: "$items" },
        { $match: { "items.processingStatus": "PROCESSED" } },
        {
          $group: {
            _id: {
              $cond: [
                { $eq: ["$items.recyclingCenterName", ""] },
                "General Sorting",
                "$items.recyclingCenterName",
              ],
            },
            recycledWeight: { $sum: "$items.recyclableWeightKg" },
          },
        },
      ]),
    ]);

    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const totalWasteCollected = Number(
      (wasteAgg[0]?.totalCollected || 0).toFixed(2)
    );
    const totalRecycledWaste = Number(
      (wasteAgg[0]?.totalRecycled || 0).toFixed(2)
    );
    const totalNonRecycledWaste = Number(
      (wasteAgg[0]?.totalNonRecycled || 0).toFixed(2)
    );
    const totalRevenue = Number((revenueAgg[0]?.totalRevenue || 0).toFixed(2));

    res.status(200).json({
      success: true,
      summary: {
        totalCustomers,
        totalOperators,
        totalRequests,
        pendingRequests,
        scheduledPickups,
        completedRequests,
        totalWasteCollected,
        totalRecycledWaste,
        totalRevenue,
      },
      charts: {
        monthlyRequests: monthlyRequestsAgg.map((m) => ({
          month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
          requests: m.count,
        })),
        monthlyRevenue: monthlyRevenueAgg.map((m) => ({
          month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
          revenue: Number(m.revenue.toFixed(2)),
        })),
        categoryDistribution: categoryDistAgg.map((c) => ({
          category: c._id,
          collectedWeight: Number((c.collectedWeight || 0).toFixed(2)),
          estimatedWeight: Number((c.estimatedWeight || 0).toFixed(2)),
        })),
        recycledVsNonRecycled: [
          { name: "Recyclable", value: totalRecycledWaste },
          { name: "Non-Recyclable", value: totalNonRecycledWaste },
        ],
        statusDistribution: statusDistAgg.map((s) => ({
          status: s._id,
          count: s.count,
        })),
        areaStats: areaStatsAgg.map((a) => ({
          area: a._id,
          requests: a.requests,
        })),
        recyclingCenters: centerStatsAgg.map((c) => ({
          center: c._id || "General Sorting",
          recycledWeight: Number((c.recycledWeight || 0).toFixed(2)),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
}
