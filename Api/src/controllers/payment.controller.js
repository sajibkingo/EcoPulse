import mongoose from "mongoose";
import Stripe from "stripe";
import CollectionRequest from "../models/collectionRequest.model.js";
import Payment from "../models/payment.model.js";
import { createNotification } from "../utils/notify.js";

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured.");
  }
  return new Stripe(secretKey);
}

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

export async function createCheckoutSession(req, res, next) {
  try {
    const { requestId } = req.body;
    if (!requestId || !mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({
        success: false,
        message: "Valid collection request ID is required.",
      });
    }

    const request = await CollectionRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found.",
      });
    }

    if (request.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only pay for your own requests.",
      });
    }

    if (request.paymentStatus === "PAID" || request.status === "PAID" || request.status === "COMPLETED") {
      return res.status(400).json({
        success: false,
        message: "This collection request has already been paid.",
      });
    }

    if (request.status !== "AWAITING_PAYMENT") {
      return res.status(400).json({
        success: false,
        message: "Payment is only available when request status is AWAITING_PAYMENT.",
      });
    }

    const existingPaid = await Payment.exists({
      requestId: request._id,
      status: "PAID",
    });
    if (existingPaid) {
      return res.status(400).json({
        success: false,
        message: "A verified payment already exists for this request.",
      });
    }

    if (!request.finalFee || request.finalFee <= 0) {
      return res.status(400).json({
        success: false,
        message: "Final collection fee is not ready.",
      });
    }

    const stripe = getStripeClient();
    const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      allowed_payment_method_types: ["card"],
      mode: "payment",
      customer_email: request.customerEmail,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `EcoPulse Collection (${request.requestNumber})`,
              description: `Waste collection service in ${request.areaName}`,
            },
            unit_amount: Math.round(request.finalFee * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        requestId: request._id.toString(),
        requestNumber: request.requestNumber,
        customerId: req.user.id,
      },
      success_url: `${clientUrl}/dashboard/requests/${request._id}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/dashboard/requests/${request._id}?payment=cancelled`,
    });

    await Payment.create({
      requestId: request._id,
      requestNumber: request.requestNumber,
      customerId: request.customerId,
      transactionId: `PENDING-${session.id}`,
      sessionId: session.id,
      amount: request.finalFee,
      currency: "USD",
      method: "Stripe",
      status: "PENDING",
    });

    request.paymentStatus = "PENDING";
    await request.save();

    res.status(200).json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyStripeSession(req, res, next) {
  try {
    const { sessionId, requestId } = req.body;
    if (!sessionId || !requestId || !mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({
        success: false,
        message: "sessionId and valid requestId are required.",
      });
    }

    const request = await CollectionRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found.",
      });
    }

    if (request.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    const alreadyPaid = await Payment.findOne({
      requestId: request._id,
      status: "PAID",
    }).lean();

    if (alreadyPaid) {
      return res.status(200).json({
        success: true,
        message: "Payment already verified.",
        request,
        payment: alreadyPaid,
      });
    }

    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (
      session.metadata?.requestId !== request._id.toString() ||
      session.metadata?.customerId !== req.user.id
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment session metadata mismatch.",
      });
    }

    const expectedCents = Math.round(request.finalFee * 100);
    if (
      typeof session.amount_total === "number" &&
      session.amount_total !== expectedCents
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount mismatch detected during gateway verification.",
      });
    }

    if (session.payment_status !== "paid") {
      await Payment.updateOne(
        { sessionId: session.id },
        { $set: { status: "FAILED" } }
      );
      request.paymentStatus = "FAILED";
      await request.save();

      return res.status(400).json({
        success: false,
        message: "Payment was not completed. Please try again.",
      });
    }

    const transactionId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.id;

    const duplicateTxn = await Payment.findOne({
      transactionId,
      status: "PAID",
    }).lean();
    if (duplicateTxn) {
      if (duplicateTxn.requestId.toString() === request._id.toString()) {
        return res.status(200).json({
          success: true,
          message: "Payment already verified.",
          request,
          payment: duplicateTxn,
        });
      }
      return res.status(400).json({
        success: false,
        message: "Duplicate transaction detected.",
      });
    }

    const payment = await Payment.findOneAndUpdate(
      { sessionId: session.id },
      {
        $set: {
          transactionId,
          status: "PAID",
          paidAt: new Date(),
        },
      },
      { new: true, upsert: true }
    );

    request.paymentStatus = "PAID";
    request.status = "PAID";
    await request.save();

    await createNotification({
      userId: request.customerId,
      title: "Payment Verified",
      message: `Payment of $${request.finalFee.toFixed(2)} for ${request.requestNumber} is verified.`,
      type: "PAYMENT_PAID",
      requestId: request._id,
    });

    if (request.operatorId) {
      await createNotification({
        userId: request.operatorId,
        title: "Request Paid — Ready for Sorting",
        message: `Customer paid for ${request.requestNumber}. You can now record waste sorting & recycling.`,
        type: "PAYMENT_PAID",
        requestId: request._id,
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment verified successfully.",
      request,
      payment,
    });
  } catch (error) {
    next(error);
  }
}

export async function markPaymentCancelled(req, res, next) {
  try {
    const { requestId } = req.body;
    if (!requestId || !mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({
        success: false,
        message: "Valid requestId is required.",
      });
    }

    const request = await CollectionRequest.findById(requestId);
    if (!request || request.customerId.toString() !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found.",
      });
    }

    if (request.paymentStatus !== "PAID") {
      request.paymentStatus = "FAILED";
      await request.save();
      await Payment.updateMany(
        { requestId: request._id, status: "PENDING" },
        { $set: { status: "FAILED" } }
      );
    }

    res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    next(error);
  }
}

export async function handleStripeWebhook(req, res) {
  const signature = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return res.status(400).json({
      success: false,
      message: "Missing Stripe signature or webhook secret.",
    });
  }

  let event;
  try {
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: `Webhook signature verification failed: ${err.message}`,
    });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const requestId = session.metadata?.requestId;

    if (requestId && session.payment_status === "paid") {
      const request = await CollectionRequest.findById(requestId);
      if (request && request.paymentStatus !== "PAID") {
        const transactionId =
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.id;

        const duplicateTxn = await Payment.exists({
          transactionId,
          status: "PAID",
        });

        if (!duplicateTxn) {
          await Payment.findOneAndUpdate(
            { sessionId: session.id },
            {
              $set: {
                transactionId,
                status: "PAID",
                paidAt: new Date(),
              },
            },
            { new: true, upsert: true }
          );

          request.paymentStatus = "PAID";
          request.status = "PAID";
          await request.save();
        }
      }
    }
  } else if (
    event.type === "checkout.session.expired" ||
    event.type === "checkout.session.async_payment_failed"
  ) {
    const session = event.data.object;
    const requestId = session.metadata?.requestId;

    if (requestId) {
      const request = await CollectionRequest.findById(requestId);
      if (request && request.paymentStatus !== "PAID") {
        request.paymentStatus = "FAILED";
        await request.save();
        await Payment.updateOne(
          { sessionId: session.id, status: "PENDING" },
          { $set: { status: "FAILED" } }
        );
      }
    }
  }

  res.status(200).json({ received: true });
}
