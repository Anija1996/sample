const crypto = require("node:crypto");
const mongoose = require("mongoose");
const courseModel = require("../models/courseModel");
const studentModel = require("../models/studentModel");
const Enrollment = require("../models/enrollmentModel");
const Payment = require("../models/paymentModel");
const AppError = require("../utils/AppError");
const getRazorpayClient = require("../utils/razorpayClient");

const sendPaymentResponse = (res, payment, statusCode = 200) =>
  res.status(statusCode).json({
    success: true,
    data: {
      paymentId: payment._id,
      orderId: payment.orderId,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      keyId: process.env.RAZORPAY_KEY_ID,
    },
  });

const createOrder = async (req, res, next) => {
  let enrollment;
  let payment;
  try {
    const { courseId } = req.body || {};
    const idempotencyKey = req.get("Idempotency-Key");

    if (
      typeof courseId !== "string" ||
      !mongoose.isValidObjectId(courseId) ||
      typeof idempotencyKey !== "string" ||
      !idempotencyKey.trim() ||
      idempotencyKey.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid courseId and Idempotency-Key are required",
      });
    }

    const normalizedKey = idempotencyKey.trim();
    const existingPayment = await Payment.findOne({
      user: req.user.id,
      idempotencyKey: normalizedKey,
    });
    if (existingPayment) {
      if (existingPayment.course.toString() !== courseId.toLowerCase()) {
        return res.status(409).json({
          success: false,
          message: "Idempotency-Key was already used for a different course",
        });
      }
      if (
        existingPayment.status === "created" ||
        existingPayment.status === "paid"
      ) {
        return sendPaymentResponse(res, existingPayment);
      }
      return res.status(409).json({
        success: false,
        message: "An order with this Idempotency-Key is already being processed",
      });
    }

    const [student, course] = await Promise.all([
      studentModel.findOne({ email: req.user.email }),
      courseModel.findById(courseId.toLowerCase()),
    ]);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found for this account",
      });
    }
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const amount = Math.round(course.fees * 100);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Course fee must be greater than zero and payable in paise",
      });
    }

    const existingEnrollment = await Enrollment.findOne({
      student: student._id,
      course: course._id,
    });
    if (existingEnrollment && existingEnrollment.status !== "cancelled") {
      return res.status(409).json({
        success: false,
        message:
          existingEnrollment.status === "active"
            ? "Student is already enrolled in this course"
            : "A payment for this course is already pending",
      });
    }

    const razorpay = getRazorpayClient();
    if (existingEnrollment) {
      enrollment = await Enrollment.findByIdAndUpdate(
        existingEnrollment._id,
        { $set: { status: "pending", payment: null, activatedAt: null } },
        { new: true },
      );
    } else {
      enrollment = await Enrollment.create({
        student: student._id,
        course: course._id,
        status: "pending",
      });
    }
    if (!enrollment) {
      throw new AppError("Enrollment could not be prepared for payment", 409);
    }

    try {
      payment = await Payment.create({
        user: req.user.id,
        student: student._id,
        course: course._id,
        enrollment: enrollment._id,
        idempotencyKey: normalizedKey,
        amount,
        currency: "INR",
        status: "creating",
      });
    } catch (error) {
      if (error.code === 11000) {
        const duplicatePayment = await Payment.findOne({
          user: req.user.id,
          idempotencyKey: normalizedKey,
        });
        if (
          duplicatePayment?.course.toString() === courseId.toLowerCase() &&
          ["created", "paid"].includes(duplicatePayment.status)
        ) {
          return sendPaymentResponse(res, duplicatePayment);
        }
        if (duplicatePayment?.status !== "creating") {
          await Enrollment.findByIdAndUpdate(enrollment._id, {
            status: "cancelled",
          });
        }
        return res.status(409).json({
          success: false,
          message: "A payment order is already being created",
        });
      }
      throw error;
    }

    let order;
    try {
      order = await razorpay.orders.create({
        amount,
        currency: "INR",
        receipt: payment._id.toString(),
        notes: {
          paymentId: payment._id.toString(),
          enrollmentId: enrollment._id.toString(),
          userId: req.user.id,
        },
      });
    } catch {
      await Payment.findByIdAndUpdate(payment._id, { status: "failed" });
      await Enrollment.findByIdAndUpdate(enrollment._id, {
        status: "cancelled",
      });
      throw new AppError("Payment provider could not create an order", 502);
    }

    if (!order?.id || order.amount !== amount || order.currency !== "INR") {
      await Payment.findByIdAndUpdate(payment._id, { status: "failed" });
      await Enrollment.findByIdAndUpdate(enrollment._id, {
        status: "cancelled",
      });
      throw new AppError("Payment provider returned an invalid order", 502);
    }

    payment.orderId = order.id;
    payment.status = "created";
    await payment.save();
    enrollment.payment = payment._id;
    await enrollment.save();

    return sendPaymentResponse(res, payment, 201);
  } catch (error) {
    next(error);
  }
};

const signatureMatches = (key, message, signature) => {
  if (typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", key)
    .update(message)
    .digest();
  const provided = Buffer.from(signature, "hex");
  return (
    provided.length === expected.length &&
    crypto.timingSafeEqual(provided, expected)
  );
};

const markPaymentPaid = async (payment, paymentId) => {
  const updatedPayment = await Payment.findOneAndUpdate(
    { _id: payment._id, status: { $ne: "paid" } },
    {
      $set: {
        status: "paid",
        razorpayPaymentId: paymentId,
        paidAt: new Date(),
      },
    },
    { new: true },
  );

  const savedPayment =
    updatedPayment || (await Payment.findById(payment._id));
  if (!savedPayment || savedPayment.razorpayPaymentId !== paymentId) {
    throw new AppError(
      "Payment is already associated with another transaction",
      409,
    );
  }

  const enrollment = await Enrollment.findByIdAndUpdate(
    savedPayment.enrollment,
    {
      $set: { status: "active", activatedAt: savedPayment.paidAt || new Date() },
    },
    { new: true },
  );
  if (!enrollment) {
    throw new AppError("Enrollment record not found for payment", 409);
  }

  return savedPayment;
};

const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, paymentId, signature } = req.body || {};
    if (
      typeof orderId !== "string" ||
      typeof paymentId !== "string" ||
      typeof signature !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "orderId, paymentId and signature are required",
      });
    }

    const payment = await Payment.findOne({
      orderId,
      user: req.user.id,
    });
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found",
      });
    }

    if (payment.status === "paid") {
      return sendPaymentResponse(res, payment);
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      throw new AppError("Razorpay is not configured", 503);
    }
    if (
      !signatureMatches(
        process.env.RAZORPAY_KEY_SECRET,
        `${orderId}|${paymentId}`,
        signature,
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature is invalid",
      });
    }

    const remotePayment = await getRazorpayClient().payments.fetch(paymentId);
    if (
      remotePayment.order_id !== orderId ||
      remotePayment.amount !== payment.amount ||
      remotePayment.currency !== payment.currency ||
      remotePayment.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match the order",
      });
    }
    if (remotePayment.status !== "captured") {
      return res.status(409).json({
        success: false,
        message: "Payment has not been captured",
      });
    }

    const updatedPayment = await markPaymentPaid(payment, paymentId);
    return sendPaymentResponse(res, updatedPayment);
  } catch (error) {
    next(error);
  }
};

const razorpayWebhook = async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      throw new AppError("Razorpay webhook is not configured", 503);
    }
    if (!Buffer.isBuffer(req.rawBody)) {
      throw new AppError("Webhook request body is unavailable", 400);
    }
    if (
      !signatureMatches(
        webhookSecret,
        req.rawBody,
        req.get("X-Razorpay-Signature"),
      )
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    if (req.body?.event === "payment.captured") {
      const remotePayment = req.body.payload?.payment?.entity;
      if (
        !remotePayment?.id ||
        !remotePayment.order_id ||
        !Number.isSafeInteger(remotePayment.amount) ||
        remotePayment.status !== "captured"
      ) {
        throw new AppError("Invalid payment.captured webhook payload", 400);
      }

      const payment = await Payment.findOne({
        orderId: remotePayment.order_id,
      });
      if (!payment) {
        return res.status(200).json({ success: true, received: true });
      }
      if (
        remotePayment.amount !== payment.amount ||
        remotePayment.currency !== payment.currency
      ) {
        throw new AppError(
          "Webhook payment does not match the stored order",
          400,
        );
      }

      await markPaymentPaid(payment, remotePayment.id);
    }

    return res.status(200).json({ success: true, received: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  razorpayWebhook,
};
