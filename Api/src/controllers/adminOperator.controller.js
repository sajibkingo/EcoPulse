import mongoose from "mongoose";
import CollectionRequest from "../models/collectionRequest.model.js";
import User from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";

export async function getAllOperators(req, res, next) {
  try {
    const operators = await User.find({ role: "OPERATOR" })
      .sort({ createdAt: -1 })
      .lean();

    const statsAgg = await CollectionRequest.aggregate([
      { $match: { operatorId: { $ne: null } } },
      {
        $group: {
          _id: "$operatorId",
          totalAssigned: { $sum: 1 },
          completedCount: {
            $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = new Map(
      statsAgg.map((s) => [s._id.toString(), s])
    );

    res.status(200).json({
      success: true,
      operators: operators.map((op) => {
        const s = statsMap.get(op._id.toString());
        return {
          _id: op._id.toString(),
          name: op.name,
          email: op.email,
          phone: op.phone || "",
          isActive: op.isActive !== false,
          createdAt: op.createdAt,
          totalAssigned: s?.totalAssigned || 0,
          completedCount: s?.completedCount || 0,
        };
      }),
    });
  } catch (error) {
    next(error);
  }
}

export async function createOperator(req, res, next) {
  try {
    const { name, email, phone, password } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      password.length < 6 ||
      !/[A-Z]/.test(password)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Full name, valid email, and temporary password (min 6 chars with at least 1 capital letter) are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const db = mongoose.connection.db;
    const usersCol = db.collection("user");
    const accountsCol = db.collection("account");

    const existing = await usersCol.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const now = new Date();
    const userInsert = await usersCol.insertOne({
      name: name.trim(),
      email: normalizedEmail,
      phone: String(phone || "").trim(),
      role: "OPERATOR",
      isActive: true,
      emailVerified: true,
      image: null,
      createdAt: now,
      updatedAt: now,
    });

    const hashedPassword = await hashPassword(password);
    await accountsCol.insertOne({
      accountId: userInsert.insertedId.toString(),
      providerId: "credential",
      userId: userInsert.insertedId,
      password: hashedPassword,
      createdAt: now,
      updatedAt: now,
    });

    res.status(201).json({
      success: true,
      message: "Operator account created successfully.",
      operator: {
        _id: userInsert.insertedId.toString(),
        name: name.trim(),
        email: normalizedEmail,
        phone: String(phone || "").trim(),
        role: "OPERATOR",
        isActive: true,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getOperatorDetails(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Operator ID.",
      });
    }

    const operator = await User.findOne({ _id: id, role: "OPERATOR" }).lean();
    if (!operator) {
      return res.status(404).json({
        success: false,
        message: "Operator not found.",
      });
    }

    const assignedRequests = await CollectionRequest.find({
      operatorId: operator._id,
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.status(200).json({
      success: true,
      operator: {
        _id: operator._id.toString(),
        name: operator.name,
        email: operator.email,
        phone: operator.phone || "",
        isActive: operator.isActive !== false,
        createdAt: operator.createdAt,
      },
      assignedRequests,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOperator(req, res, next) {
  try {
    const { id } = req.params;
    const { name, phone, isActive } = req.body;

    const updates = {};
    if (typeof name === "string" && name.trim().length >= 2) {
      updates.name = name.trim();
    }
    if (typeof phone === "string") {
      updates.phone = phone.trim();
    }
    if (typeof isActive === "boolean") {
      updates.isActive = isActive;
    }

    const updated = await User.findOneAndUpdate(
      { _id: id, role: "OPERATOR" },
      { $set: updates },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Operator not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Operator updated successfully.",
      operator: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteOrDeactivateOperator(req, res, next) {
  try {
    const { id } = req.params;
    const operator = await User.findOne({ _id: id, role: "OPERATOR" });

    if (!operator) {
      return res.status(404).json({
        success: false,
        message: "Operator not found.",
      });
    }

    const hasRecords = await CollectionRequest.exists({
      operatorId: operator._id,
    });

    if (hasRecords) {
      operator.isActive = false;
      await operator.save();
      return res.status(200).json({
        success: true,
        deactivated: true,
        message:
          "Operator has existing collection records and was deactivated instead of deleted.",
      });
    }

    const db = mongoose.connection.db;
    await db.collection("account").deleteMany({ userId: operator._id });
    await User.deleteOne({ _id: operator._id });

    res.status(200).json({
      success: true,
      deactivated: false,
      message: "Unused Operator account deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
