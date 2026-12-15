const express = require("express");
const {
  createOrder,
  verifyPayment,
  razorpayWebhook,
} = require("../controllers/paymentController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/webhook", razorpayWebhook);
router.post("/orders", protect, authorize("student"), createOrder);
router.post("/verify", protect, authorize("student"), verifyPayment);

module.exports = router;
