
const express = require("express");

const router = express.Router();

const {
  getAllActivityLogs,
  getActivityLog,
} = require("../controllers/activityLogController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

router.get(
  "/",
  protect,
  authorizeRoles("Admin"),
  getAllActivityLogs,
);

router.get(
  "/:projectId",
  protect,
  authorizeRoles("Admin", "Project Manager", "Team Member"),
  getActivityLog,
);

module.exports = router;
