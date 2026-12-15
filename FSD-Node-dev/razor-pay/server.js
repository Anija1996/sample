const crypto = require("node:crypto");
const path = require("node:path");
const express = require("express");
const Razorpay = require("razorpay");
const isValidPaymentSignature = require("./utils/paymentSignature");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
const createdOrders = new Map();
const verifiedPayments = new Map();

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/create-order", async (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(503).json({
      success: false,
      message: "Razorpay is not configured on the server",
    });
  }

  const amount = Number(process.env.DEMO_AMOUNT_PAISE || 100);
  if (!Number.isSafeInteger(amount) || amount < 100) {
    return res.status(500).json({
      success: false,
      message: "Demo amount must be configured as at least 100 paise",
    });
  }

  try {
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `demo_${crypto.randomBytes(8).toString("hex")}`,
    });

    createdOrders.set(order.id, {
      amount: order.amount,
      currency: order.currency,
    });

    return res.status(201).json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
    });
  } catch (error) {
    console.error("Razorpay order creation failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Could not create a Razorpay order",
    });
  }
});

app.post("/api/verify-payment", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body || {};

  if (
    typeof razorpay_order_id !== "string" ||
    !razorpay_order_id ||
    typeof razorpay_payment_id !== "string" ||
    !razorpay_payment_id ||
    typeof razorpay_signature !== "string" ||
    !razorpay_signature
  ) {
    return res.status(400).json({
      success: false,
      message:
        "razorpay_order_id, razorpay_payment_id, and razorpay_signature are required",
    });
  }

  const order = createdOrders.get(razorpay_order_id);
  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order was not created by this running demo server",
    });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(503).json({
      success: false,
      message: "Razorpay is not configured on the server",
    });
  }

  if (
    !isValidPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      keySecret,
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Payment signature is invalid",
    });
  }

  const alreadyVerifiedOrder = verifiedPayments.get(razorpay_payment_id);
  if (alreadyVerifiedOrder && alreadyVerifiedOrder !== razorpay_order_id) {
    return res.status(409).json({
      success: false,
      message: "Payment has already been associated with another order",
    });
  }

  verifiedPayments.set(razorpay_payment_id, razorpay_order_id);

  return res.status(200).json({
    success: true,
    verified: true,
    message: "Payment signature verified",
    order_id: razorpay_order_id,
    payment_id: razorpay_payment_id,
    amount: order.amount,
    currency: order.currency,
  });
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => {
    console.log(`Razorpay demo is running at http://localhost:${port}`);
  });
}

module.exports = app;
