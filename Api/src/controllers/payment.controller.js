import mongoose from "mongoose";
import Payment from "../models/payment.model.js";

export async function getCustomerPayments(req, res, next) {
  try {
    const customerObjectId = new mongoose.Types.ObjectId(req.user.id);
    const payments = await Payment.find({ customerId: customerObjectId })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    next(error);
  }
}
