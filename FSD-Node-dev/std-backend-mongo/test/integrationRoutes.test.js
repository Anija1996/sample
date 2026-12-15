const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { test } = require("node:test");

const originalWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
process.env.RAZORPAY_WEBHOOK_SECRET = "test-webhook-secret";
const app = require("../app");

test("integration routes validate requests and verify Razorpay webhook signatures", async () => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const postJson = (path, body, headers = {}) =>
    fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify(body),
    });

  try {
    const invalidRequests = [
      ["/api/auth/google", {}, 400],
      ["/api/auth/forgot-password", { email: "invalid" }, 400],
      [
        "/api/auth/reset-password",
        { token: "invalid", password: "short" },
        400,
      ],
      [
        "/api/payments/orders",
        { courseId: "507f1f77bcf86cd799439011" },
        401,
      ],
    ];

    for (const [path, body, expectedStatus] of invalidRequests) {
      const response = await postJson(path, body);
      assert.equal(response.status, expectedStatus, path);
      await response.arrayBuffer();
    }

    const unauthorizedEnrollments = await fetch(
      `${baseUrl}/api/enrollments/me`,
      {},
    );
    assert.equal(unauthorizedEnrollments.status, 401);
    await unauthorizedEnrollments.arrayBuffer();

    const webhookBody = JSON.stringify({ event: "unsupported.event" });
    const invalidWebhook = await postJson(
      "/api/payments/webhook",
      JSON.parse(webhookBody),
      { "X-Razorpay-Signature": "0".repeat(64) },
    );
    assert.equal(invalidWebhook.status, 401);
    await invalidWebhook.arrayBuffer();

    const signature = crypto
      .createHmac("sha256", "test-webhook-secret")
      .update(webhookBody)
      .digest("hex");
    const validWebhook = await fetch(`${baseUrl}/api/payments/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Razorpay-Signature": signature,
      },
      body: webhookBody,
    });
    assert.equal(validWebhook.status, 200);
    assert.deepEqual(await validWebhook.json(), {
      success: true,
      received: true,
    });
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
    if (originalWebhookSecret === undefined) {
      delete process.env.RAZORPAY_WEBHOOK_SECRET;
    } else {
      process.env.RAZORPAY_WEBHOOK_SECRET = originalWebhookSecret;
    }
  }
});
