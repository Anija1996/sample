const express = require("express");

const {
  getAdminDashboard,
  getProjectManagerDashboard,
  getTeamMemberDashboard,
} = require("../controllers/dashboardController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const router = express.Router();

router.get(
  "/admin",
  protect,
  authorizeRoles("Admin"),
  getAdminDashboard
);

router.get(
  "/project-manager",
  protect,
  authorizeRoles("Project Manager"),
  getProjectManagerDashboard
);

router.get(
  "/team-member",
  protect,
  authorizeRoles("Team Member"),
  getTeamMemberDashboard
);

module.exports = router;
