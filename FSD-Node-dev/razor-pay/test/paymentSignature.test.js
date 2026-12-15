const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { test } = require("node:test");
const isValidPaymentSignature = require("../utils/paymentSignature");
const app = require("../server");

test("validates a Razorpay order and payment signature", () => {
  const orderId = "order_demo123";
  const paymentId = "pay_demo123";
  const secret = "test-secret";
  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  assert.equal(
    isValidPaymentSignature(orderId, paymentId, signature, secret),
    true,
  );
  assert.equal(
    isValidPaymentSignature(orderId, "pay_other", signature, secret),
    false,
  );
  assert.equal(isValidPaymentSignature(orderId, paymentId, "bad", secret), false);
});

test("API validates create-order setup and missing verification fields", async () => {
  const originalKeyId = process.env.RAZORPAY_KEY_ID;
  const originalKeySecret = process.env.RAZORPAY_KEY_SECRET;
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;

  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const createOrder = await fetch(`${baseUrl}/api/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(createOrder.status, 503);
    await createOrder.arrayBuffer();

    const verifyPayment = await fetch(`${baseUrl}/api/verify-payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(verifyPayment.status, 400);
    await verifyPayment.arrayBuffer();
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
    if (originalKeyId === undefined) {
      delete process.env.RAZORPAY_KEY_ID;
    } else {
      process.env.RAZORPAY_KEY_ID = originalKeyId;
    }
    if (originalKeySecret === undefined) {
      delete process.env.RAZORPAY_KEY_SECRET;
    } else {
      process.env.RAZORPAY_KEY_SECRET = originalKeySecret;
    }
  }
});
