
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  getAllActivityLogs,
  getActivityLog,
} = require("../controllers/activityLogController");

const router = express.Router();

router.use(protect);

router.get("/", getAllActivityLogs);
router.get("/:projectId", getActivityLog);

module.exports = router;
