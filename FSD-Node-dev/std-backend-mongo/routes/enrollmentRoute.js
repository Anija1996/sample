const express = require("express");
const { getMyEnrollments } = require("../controllers/enrollmentController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/me", protect, authorize("student"), getMyEnrollments);

module.exports = router;
