import mongoose from "mongoose";

const requestItemSchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    categoryName: {
      type: String,
      required: true,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    estimatedWeightKg: {
      type: Number,
      required: true,
      min: 0.1,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    wasteImage: {
      type: String,
      default: null,
    },
    actualWeightKg: {
      type: Number,
      default: 0,
      min: 0,
    },
    recyclableWeightKg: {
      type: Number,
      default: 0,
      min: 0,
    },
    nonRecyclableWeightKg: {
      type: Number,
      default: 0,
      min: 0,
    },
    recyclingCenterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RecyclingCenter",
      default: null,
    },
    recyclingCenterName: {
      type: String,
      default: "",
    },
    processingNotes: {
      type: String,
      default: "",
    },
    processingStatus: {
      type: String,
      enum: ["PENDING", "PROCESSED"],
      default: "PENDING",
    },
  },
  { _id: true }
);

const collectionRequestSchema = new mongoose.Schema(
  {
    requestNumber: {
      type: String,
      required: true,
      unique: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
    },
    customerEmail: {
      type: String,
      required: true,
    },
    customerPhone: {
      type: String,
      default: "",
    },
    operatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    operatorName: {
      type: String,
      default: "",
    },
    operatorEmail: {
      type: String,
      default: "",
    },
    operatorPhone: {
      type: String,
      default: "",
    },
    areaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Area",
      required: true,
    },
    areaName: {
      type: String,
      required: true,
    },
    pickupAddress: {
      type: String,
      required: true,
      trim: true,
    },
    preferredDate: {
      type: String,
      required: true,
    },
    preferredTimeSlot: {
      type: String,
      required: true,
    },
    instructions: {
      type: String,
      default: "",
      trim: true,
    },
    scheduledDate: {
      type: String,
      default: "",
    },
    scheduledTimeSlot: {
      type: String,
      default: "",
    },
    items: {
      type: [requestItemSchema],
      required: true,
    },
    estimatedFee: {
      type: Number,
      required: true,
      min: 0,
    },
    finalFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: [
        "REQUESTED",
        "APPROVED",
        "REJECTED",
        "SCHEDULED",
        "COLLECTED",
        "AWAITING_PAYMENT",
        "PAID",
        "COMPLETED",
        "CANCELLED",
      ],
      default: "REQUESTED",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PENDING", "PAID", "FAILED"],
      default: "UNPAID",
      index: true,
    },
    rejectionReason: {
      type: String,
      default: "",
    },
    collectionProofImage: {
      type: String,
      default: null,
    },
    collectionNotes: {
      type: String,
      default: "",
    },
    collectedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const CollectionRequest =
  mongoose.models.CollectionRequest ||
  mongoose.model("CollectionRequest", collectionRequestSchema);

export default CollectionRequest;
