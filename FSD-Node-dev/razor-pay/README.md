# Razorpay Standard Checkout demo

This standalone demo uses Express for server-side Razorpay order creation and
signature verification, and a plain browser frontend for Standard Checkout.
It does not use a database. The server keeps demo-created orders in memory, so
restart the server before creating a new checkout if it has restarted.

## Setup

1. Rotate any Razorpay secret that has been shared or exposed. Do not reuse it.
2. Add the replacement Razorpay **Test Mode** key ID and key secret to `.env`.
   Keep both values server-side; never add the secret to frontend files.
3. Optionally adjust `DEMO_AMOUNT_PAISE` (minimum is 100, or ₹1.00).
4. From this directory, run `npm start`.
5. Open <http://localhost:3000> and click **Pay securely**.

The backend creates the amount from `DEMO_AMOUNT_PAISE`, not from a browser
request. On successful checkout, the frontend sends the three Razorpay response
fields back to the server for HMAC-SHA256 verification.

Use Razorpay test cards and UPI details from the Razorpay test-mode
documentation. The order and verified payment are held in memory only. This is
a classroom demo, not production payment bookkeeping: it has no user
authentication, durable order storage, webhook handling, or reconciliation.

## Endpoints

- `POST /api/create-order` — creates a Razorpay order for the configured demo
  amount and returns `order_id`, `amount`, `currency`, and the public `key_id`.
- `POST /api/verify-payment` — accepts `razorpay_order_id`,
  `razorpay_payment_id`, and `razorpay_signature`; returns success only when
  the order was created by this running server and the signature matches.

Run `npm test` to test signature validation without contacting Razorpay.
